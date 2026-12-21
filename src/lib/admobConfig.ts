/**
 * Configuración de IDs de Google AdMob para Android (Capacitor).
 *
 * IMPORTANTE:
 * 1. Los IDs actuales son los IDs OFICIALES DE PRUEBA de Google AdMob.
 * 2. Antes de publicar en producción en Google Play Store, reemplázalos
 *    por tus IDs reales creados en https://admob.google.com
 */
export const ADMOB_CONFIG = {
  // Cambiar a false cuando pongas tus IDs reales de producción
  isTesting: true,

  // IDs oficiales de prueba de Google AdMob para Android
  androidInterstitialId: 'ca-app-pub-3940256099942544/1033173712',
  androidRewardedId: 'ca-app-pub-3940256099942544/5224354917',

  // IDs de ejemplo para App ID en android/app/src/main/AndroidManifest.xml:
  // ca-app-pub-3940256099942544~3347511713 (reemplazar por tu App ID real)
};
