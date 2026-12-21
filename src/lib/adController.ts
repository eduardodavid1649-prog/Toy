import { AD_CONFIG } from '../data/monetizationConfig';
import { AdResult } from '../types';

export interface ActiveAdSession {
  id: number;
  kind: 'rewarded' | 'interstitial';
  placement: string;
  durationSec: number;
  title: string;
  subtitle: string;
}

type AdEventListener = {
  onRewardEarned?: (result: AdResult) => void;
  onDismissed?: (result: AdResult) => void;
  onError?: (result: AdResult) => void;
};

export interface AdAdapter {
  showRewarded: (placement: string) => Promise<AdResult>;
  showInterstitial: (placement: string) => Promise<AdResult>;
}

/**
 * AdSlotController desacoplado.
 * Por defecto usa el simulador local con UI integrada.
 * Para conectar un SDK real en producción llama a `adController.setAdapter(...)`:
 * - Android (Capacitor + @capacitor-community/admob)
 * - Portales HTML5 (GameDistribution, CrazyGames, Poki)
 * - Web propia (Google AdSense / H5 Games Ads `adBreak`)
 */
export class AdSlotController {
  private lastInterstitialAt = 0;
  private listeners = new Set<AdEventListener>();
  private sessionCounter = 0;
  private activeResolve: ((result: AdResult) => void) | null = null;
  private activeSession: ActiveAdSession | null = null;
  private onSessionChange: ((session: ActiveAdSession | null) => void) | null = null;
  private simulateError = false;
  private adFree = false;
  private externalAdapter: AdAdapter | null = null;

  public configure(opts: { adFree: boolean; simulateError: boolean }) {
    this.adFree = opts.adFree;
    this.simulateError = opts.simulateError;
  }

  public setAdapter(adapter: AdAdapter | null) {
    this.externalAdapter = adapter;
  }

  public bindPresenter(cb: (session: ActiveAdSession | null) => void) {
    this.onSessionChange = cb;
  }

  public subscribe(listener: AdEventListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(event: 'onRewardEarned' | 'onDismissed' | 'onError', result: AdResult) {
    this.listeners.forEach((l) => l[event]?.(result));
  }

  public getCooldownRemainingMs(): number {
    if (this.lastInterstitialAt === 0) return 0;
    return Math.max(0, AD_CONFIG.interstitialCooldownMs - (Date.now() - this.lastInterstitialAt));
  }

  public async showRewarded(placement: string, title: string, subtitle: string): Promise<AdResult> {
    if (this.simulateError) {
      const err: AdResult = {
        placement,
        status: 'error',
        message: 'No hay anuncios disponibles en este momento (error simulado).',
      };
      this.emit('onError', err);
      return err;
    }

    // Delegación directa al SDK real (AdMob / GameDistribution / AdSense H5)
    if (this.externalAdapter) {
      try {
        const res = await this.externalAdapter.showRewarded(placement);
        if (res.status === 'rewarded') this.emit('onRewardEarned', res);
        else if (res.status === 'error') this.emit('onError', res);
        else this.emit('onDismissed', res);
        return res;
      } catch {
        const err: AdResult = {
          placement,
          status: 'error',
          message: 'Error al mostrar el anuncio recompensado.',
        };
        this.emit('onError', err);
        return err;
      }
    }

    return new Promise<AdResult>((resolve) => {
      this.sessionCounter += 1;
      const session: ActiveAdSession = {
        id: this.sessionCounter,
        kind: 'rewarded',
        placement,
        durationSec: AD_CONFIG.rewardedDurationSec,
        title,
        subtitle,
      };
      this.activeSession = session;
      this.activeResolve = resolve;
      this.onSessionChange?.(session);
    });
  }

  public async showInterstitial(placement: string): Promise<AdResult> {
    // Respeta el pase Sin Anuncios
    if (this.adFree) {
      return { placement, status: 'dismissed', message: 'Usuario sin anuncios' };
    }
    // Respeta cooldown para no saturar al jugador
    if (this.getCooldownRemainingMs() > 0) {
      return { placement, status: 'dismissed', message: 'En cooldown' };
    }
    if (this.simulateError) {
      const err: AdResult = {
        placement,
        status: 'error',
        message: 'Anuncio intersticial omitido por error de red (simulado).',
      };
      this.emit('onError', err);
      return err;
    }

    if (this.externalAdapter) {
      this.lastInterstitialAt = Date.now();
      try {
        const res = await this.externalAdapter.showInterstitial(placement);
        if (res.status === 'error') this.emit('onError', res);
        else this.emit('onDismissed', res);
        return res;
      } catch {
        const err: AdResult = {
          placement,
          status: 'error',
          message: 'Error al mostrar el anuncio intersticial.',
        };
        this.emit('onError', err);
        return err;
      }
    }

    return new Promise<AdResult>((resolve) => {
      this.lastInterstitialAt = Date.now();
      this.sessionCounter += 1;
      const session: ActiveAdSession = {
        id: this.sessionCounter,
        kind: 'interstitial',
        placement,
        durationSec: AD_CONFIG.interstitialDurationSec,
        title: 'Pausa breve entre niveles',
        subtitle: 'Con el pase Sin Anuncios nunca verás esta pausa.',
      };
      this.activeSession = session;
      this.activeResolve = resolve;
      this.onSessionChange?.(session);
    });
  }

  public completeActiveAd() {
    if (!this.activeSession || !this.activeResolve) return;
    const session = this.activeSession;
    const resolve = this.activeResolve;
    this.activeSession = null;
    this.activeResolve = null;
    this.onSessionChange?.(null);

    if (session.kind === 'rewarded') {
      const res: AdResult = { placement: session.placement, status: 'rewarded' };
      this.emit('onRewardEarned', res);
      resolve(res);
    } else {
      const res: AdResult = { placement: session.placement, status: 'dismissed' };
      this.emit('onDismissed', res);
      resolve(res);
    }
  }

  public dismissActiveAd() {
    if (!this.activeSession || !this.activeResolve) return;
    const session = this.activeSession;
    const resolve = this.activeResolve;
    this.activeSession = null;
    this.activeResolve = null;
    this.onSessionChange?.(null);

    const res: AdResult = {
      placement: session.placement,
      status: 'dismissed',
      message: session.kind === 'rewarded' ? 'Anuncio cerrado antes de recibir la recompensa.' : undefined,
    };
    this.emit('onDismissed', res);
    resolve(res);
  }

  public resetCooldown() {
    this.lastInterstitialAt = 0;
  }
}

export const adController = new AdSlotController();
