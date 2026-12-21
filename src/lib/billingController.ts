import { STORE_PRODUCTS, StoreProduct } from '../data/monetizationConfig';
import { PurchaseResult } from '../types';

type BillingListener = {
  onPurchaseSuccess?: (result: PurchaseResult) => void;
  onDismissed?: (result: PurchaseResult) => void;
  onError?: (result: PurchaseResult) => void;
};

/**
 * BillingController desacoplado.
 * En el prototipo simula el flujo de compra localmente y persiste en localStorage.
 * En producción puedes conectar:
 * - Stripe Checkout / Lemon Squeezy (web propia)
 * - Google Play Billing vía Capacitor / Trusted Web Activity (Android)
 */
export class BillingController {
  private listeners = new Set<BillingListener>();
  private simulateError = false;

  public configure(opts: { simulateError: boolean }) {
    this.simulateError = opts.simulateError;
  }

  public subscribe(listener: BillingListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(event: 'onPurchaseSuccess' | 'onDismissed' | 'onError', result: PurchaseResult) {
    this.listeners.forEach((l) => l[event]?.(result));
  }

  public getProducts(): StoreProduct[] {
    return STORE_PRODUCTS;
  }

  public async purchase(sku: string): Promise<PurchaseResult> {
    const product = STORE_PRODUCTS.find((p) => p.sku === sku);
    if (!product) {
      const err: PurchaseResult = { sku, status: 'error', message: 'Producto no encontrado.' };
      this.emit('onError', err);
      return err;
    }

    await new Promise((r) => setTimeout(r, 380));

    if (this.simulateError) {
      const err: PurchaseResult = {
        sku,
        status: 'error',
        message: 'La compra fue cancelada o falló la conexión (error simulado).',
      };
      this.emit('onError', err);
      return err;
    }

    const res: PurchaseResult = { sku, status: 'success' };
    this.emit('onPurchaseSuccess', res);
    return res;
  }

  public async restorePurchases(ownedSkus: string[]): Promise<PurchaseResult[]> {
    await new Promise((r) => setTimeout(r, 300));
    return ownedSkus.map((sku) => {
      const res: PurchaseResult = { sku, status: 'success' };
      this.emit('onPurchaseSuccess', res);
      return res;
    });
  }
}

export const billingController = new BillingController();
