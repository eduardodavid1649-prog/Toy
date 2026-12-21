import { PackId } from '../types';

export interface StoreProduct {
  sku: string;
  title: string;
  description: string;
  priceLabel: string;
  type: 'ad_free' | 'pack' | 'booster_bundle';
  packId?: PackId;
  featured?: boolean;
}

export const AD_CONFIG = {
  // Mínimo de segundos entre anuncios intersticiales (nunca en medio de una partida)
  interstitialCooldownMs: 90_000,
  // Simulación local de duración de anuncio recompensado / intersticial
  rewardedDurationSec: 4,
  interstitialDurationSec: 2,
  // Duración del pase temporal de nivel desbloqueado por anuncio (30 min)
  tempLevelPassDurationMs: 30 * 60 * 1000,
};

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    sku: 'remove_ads',
    title: 'Pase Sin Anuncios',
    description: 'Elimina para siempre los anuncios intersticiales entre niveles. Los anuncios recompensados siguen disponibles como ayuda opcional.',
    priceLabel: '$2.99 USD',
    type: 'ad_free',
    featured: true,
  },
  {
    sku: 'pack_retro',
    title: 'Pack Cuarto Retro',
    description: 'Desbloquea 4 niveles retro con robots de lata, peonzas y una Caja Misteriosa extra.',
    priceLabel: '$1.99 USD',
    type: 'pack',
    packId: 'retro',
  },
  {
    sku: 'pack_fair',
    title: 'Pack Feria de Peluches',
    description: 'Desbloquea 4 niveles temáticos de feria con cintas de premio y evento contrarreloj.',
    priceLabel: '$1.99 USD',
    type: 'pack',
    packId: 'fair',
  },
  {
    sku: 'pack_wood',
    title: 'Pack Taller de Madera',
    description: 'Desbloquea 4 desafíos avanzados con cajas dobles, candados y entrega de regalos.',
    priceLabel: '$1.99 USD',
    type: 'pack',
    packId: 'wood',
  },
  {
    sku: 'booster_starter_kit',
    title: 'Caja de Boosters',
    description: 'Incluye +3 Martillos, +3 Guantes, +3 Barajar y +2 (+5 Movimientos).',
    priceLabel: '$0.99 USD',
    type: 'booster_bundle',
  },
];
