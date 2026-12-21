import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  Flame,
  Gift,
  Home,
  Play,
  PlayCircle,
  RotateCcw,
  Save,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { DAILY_REWARDS, TOY_META } from '../data/levelsConfig';
import { STORE_PRODUCTS } from '../data/monetizationConfig';
import { ActiveAdSession } from '../lib/adController';
import { formatSavedTime } from '../lib/storage';
import { BoosterKind, LevelConfig, SaveData, ToyKind } from '../types';
import { ToyPieceSvg } from './ToyPieceSvg';

/* ===================== MODAL DE VICTORIA ===================== */
export function VictoryModal({
  level,
  score,
  stars,
  mysteryEarned,
  hasNext,
  onNext,
  onReplay,
  onMap,
}: {
  level: LevelConfig;
  score: number;
  stars: number;
  mysteryEarned: boolean;
  hasNext: boolean;
  onNext: () => void;
  onReplay: () => void;
  onMap: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 bg-[#3B2518]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="animate-modal-enter bg-[#FFFDF9] rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center border-2 border-[#E7D5BC]">
        <div className="flex justify-center gap-2 mb-3">
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`w-12 h-12 ${
                stars >= n
                  ? 'text-[#D97706] fill-[#FACC15] drop-shadow'
                  : 'text-[#D6C3A9] fill-[#EFE3D2]'
              }`}
            />
          ))}
        </div>

        <h2 className="font-display font-bold text-3xl text-[#3B2518]">
          ¡Nivel completado!
        </h2>
        <p className="text-sm font-bold text-[#9A633C] mt-1">
          {level.name}
        </p>

        <div className="my-4 bg-[#F6E9D7] rounded-2xl py-3 px-4">
          <div className="text-xs font-bold text-[#7C4F32]">Puntaje final</div>
          <div className="font-display font-bold text-3xl text-[#3B2518] tabular-nums">
            {score.toLocaleString('es-ES')}
          </div>
        </div>

        {mysteryEarned && level.mysteryChallenge && (
          <div className="mb-4 bg-[#FEF3C7] border border-[#F59E0B]/50 rounded-2xl p-3 flex items-center gap-2.5 text-left">
            <Gift className="w-7 h-7 text-[#D97706] shrink-0" />
            <div className="text-xs font-bold text-[#78350F]">
              Caja Misteriosa abierta: +{level.mysteryChallenge.reward.amount}{' '}
              {level.mysteryChallenge.reward.booster === 'hammer'
                ? 'Martillo'
                : level.mysteryChallenge.reward.booster === 'glove'
                ? 'Guante'
                : level.mysteryChallenge.reward.booster === 'shuffle'
                ? 'Barajar'
                : '+5 Movs'}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          {hasNext ? (
            <button
              type="button"
              onClick={onNext}
              className="toy-cta-primary text-white font-display font-bold text-xl py-3.5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              Siguiente nivel
            </button>
          ) : (
            <button
              type="button"
              onClick={onMap}
              className="toy-cta-primary text-white font-display font-bold text-xl py-3.5 rounded-2xl cursor-pointer"
            >
              Volver al mapa
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="py-2.5 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] font-bold text-sm hover:bg-[#FDE68A] cursor-pointer"
            >
              Repetir
            </button>
            <button
              type="button"
              onClick={onMap}
              className="py-2.5 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] font-bold text-sm hover:bg-[#FDE68A] cursor-pointer"
            >
              Mapa
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================== MODAL GAME OVER + RESCATE CLARO ===================== */
export function GameOverModal({
  level,
  objectiveProgress,
  reason,
  rescueUsed,
  onRescueAd,
  onRetry,
  onMap,
}: {
  level: LevelConfig;
  objectiveProgress: number[];
  reason: 'moves' | 'time';
  rescueUsed: boolean;
  onRescueAd: () => void;
  onRetry: () => void;
  onMap: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 bg-[#3B2518]/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="animate-modal-enter bg-[#FFFDF9] rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center border-2 border-[#E7D5BC]">
        <h2 className="font-display font-bold text-3xl text-[#3B2518]">
          {reason === 'time' ? '¡Se acabó el tiempo!' : '¡Sin movimientos!'}
        </h2>
        <p className="text-sm font-bold text-[#9A633C] mt-1 mb-4">
          Estuviste muy cerca de lograrlo:
        </p>

        {/* Qué tan cerca quedó el jugador de cada objetivo */}
        <div className="space-y-2.5 mb-5 text-left">
          {level.objectives.map((obj, idx) => {
            const current = Math.min(obj.target, objectiveProgress[idx] ?? 0);
            const remaining = Math.max(0, obj.target - current);
            const pct = Math.min(100, Math.round((current / obj.target) * 100));
            return (
              <div key={idx} className="bg-[#F6E9D7] rounded-xl p-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#4B2E1E] mb-1">
                  <span>{obj.label}</span>
                  <span className="tabular-nums">
                    {remaining === 0 ? 'Completado' : `Faltan ${remaining}`}
                  </span>
                </div>
                <div className="h-2 bg-[#E2D0B6] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      remaining === 0 ? 'bg-[#10B981]' : 'bg-[#EA580C]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* 1 sola opción principal de rescate antes de reintentar */}
        <div className="flex flex-col gap-2.5">
          {!rescueUsed && (
            <button
              type="button"
              onClick={onRescueAd}
              className="toy-cta-green text-white font-display font-bold text-lg py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <PlayCircle className="w-5 h-5" />
              {reason === 'time' ? 'Ver anuncio · +20 s' : 'Ver anuncio · +5 movimientos'}
            </button>
          )}

          <button
            type="button"
            onClick={onRetry}
            className="py-3 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] font-bold text-sm hover:bg-[#FDE68A] flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reintentar nivel
          </button>

          <button
            type="button"
            onClick={onMap}
            className="py-2 text-xs font-bold text-[#8C6447] hover:text-[#3B2518] cursor-pointer"
          >
            Volver al mapa
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===================== MODAL DE PAUSA ===================== */
export function PauseModal({
  muted,
  colorblindMode,
  onResume,
  onRestart,
  onSaveGame,
  onToggleMute,
  onToggleColorblind,
  onExitMap,
  onGoHome,
}: {
  muted: boolean;
  colorblindMode: boolean;
  onResume: () => void;
  onRestart: () => void;
  onSaveGame: () => void;
  onToggleMute: () => void;
  onToggleColorblind: () => void;
  onExitMap: () => void;
  onGoHome: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 bg-[#3B2518]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="animate-modal-enter bg-[#FFFDF9] rounded-3xl shadow-2xl max-w-xs w-full p-6 text-center border-2 border-[#E7D5BC]">
        <h2 className="font-display font-bold text-2xl text-[#3B2518] mb-4">Pausa</h2>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="toy-cta-primary text-white font-display font-bold text-lg py-3 rounded-2xl cursor-pointer"
          >
            Continuar
          </button>
          <button
            type="button"
            onClick={onSaveGame}
            className="py-2.5 rounded-xl bg-[#E0F2FE] text-[#0369A1] font-bold text-sm hover:bg-[#BAE6FD] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Guardar partida
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="py-2.5 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] font-bold text-sm hover:bg-[#FDE68A] cursor-pointer"
          >
            Reiniciar nivel
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="py-2.5 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] font-bold text-sm hover:bg-[#FDE68A] flex items-center justify-center gap-2 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            Sonido: {muted ? 'Desactivado' : 'Activo'}
          </button>
          <button
            type="button"
            onClick={onToggleColorblind}
            className="py-2.5 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] font-bold text-sm hover:bg-[#FDE68A] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            Alto contraste: {colorblindMode ? 'Sí' : 'No'}
          </button>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onExitMap}
              className="py-2.5 rounded-xl bg-[#EFE3D2] text-[#4B2E1E] text-xs font-bold hover:bg-[#FDE68A] cursor-pointer"
            >
              Mapa
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="py-2.5 rounded-xl bg-[#EFE3D2] text-[#4B2E1E] text-xs font-bold hover:bg-[#FDE68A] flex items-center justify-center gap-1 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              Inicio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================== MODAL DE AJUSTES + DEV/PREVIEW + GUÍA ===================== */
export function SettingsModal({
  save,
  onClose,
  onToggleMute,
  onToggleColorblind,
  onOpenShop,
  onSaveProgressNow,
  onExportSave,
  onImportSaveFile,
  onContinueSnapshot,
  onClearSnapshot,
  onUpdateDevMode,
  onGrantBoosters,
  onToggleAdFree,
  onUnlockAllPacks,
  onResetCooldown,
  onResetSave,
  onPreviewFinale,
}: {
  save: SaveData;
  onClose: () => void;
  onToggleMute: () => void;
  onToggleColorblind: () => void;
  onOpenShop: () => void;
  onSaveProgressNow: () => void;
  onExportSave: () => void;
  onImportSaveFile: (file: File) => void;
  onContinueSnapshot: () => void;
  onClearSnapshot: () => void;
  onUpdateDevMode: (patch: Partial<SaveData['devMode']>) => void;
  onGrantBoosters: () => void;
  onToggleAdFree: () => void;
  onUnlockAllPacks: () => void;
  onResetCooldown: () => void;
  onResetSave: () => void;
  onPreviewFinale: () => void;
}) {
  const [tab, setTab] = useState<'general' | 'save' | 'dev' | 'guide'>('general');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewKinds: ToyKind[] = ['block', 'ball', 'duck', 'marble', 'bear', 'rocket'];

  return (
    <div className="fixed inset-0 z-40 bg-[#3B2518]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="animate-modal-enter bg-[#FFFDF9] rounded-3xl shadow-2xl max-w-lg w-full max-h-[88vh] flex flex-col border-2 border-[#E7D5BC] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFE3D2]">
          <h2 className="font-display font-bold text-2xl text-[#3B2518]">Ajustes</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ajustes"
            className="h-9 w-9 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pestañas */}
        <div className="flex gap-1 p-2 bg-[#F6E9D7]/70 border-b border-[#EFE3D2] overflow-x-auto">
          {[
            { id: 'general', label: 'General' },
            { id: 'save', label: 'Guardado' },
            { id: 'dev', label: 'Dev' },
            { id: 'guide', label: 'Monetización' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'general' | 'save' | 'dev' | 'guide')}
              className={`flex-1 py-2 px-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-[#FFFDF9] text-[#3B2518] shadow-sm'
                  : 'text-[#7C4F32] hover:text-[#3B2518]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          {tab === 'save' && (
            <div className="space-y-4">
              <div className="bg-[#F6E9D7] rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm text-[#3B2518] flex items-center gap-1.5">
                    <Save className="w-4 h-4 text-[#0284C7]" />
                    Guardado local en navegador
                  </div>
                  <span className="text-[11px] font-bold text-[#7C4F32] tabular-nums">
                    {formatSavedTime(save.lastSavedAt)}
                  </span>
                </div>
                <p className="text-xs text-[#6D4226] font-semibold">
                  Tu progreso (estrellas, boosters, vidas, vitrina y racha) se guarda automáticamente en este dispositivo.
                </p>
                <button
                  type="button"
                  onClick={onSaveProgressNow}
                  className="toy-cta-blue text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Guardar progreso ahora
                </button>
              </div>

              {save.activeSnapshot && (
                <div className="bg-[#E0F2FE] border border-[#7DD3FC] rounded-2xl p-4 space-y-2.5">
                  <div className="text-sm font-bold text-[#0C4A6E]">
                    Partida guardada: Nivel {save.activeSnapshot.levelOrder} · {save.activeSnapshot.levelName}
                  </div>
                  <div className="text-xs font-bold text-[#0369A1] tabular-nums">
                    {save.activeSnapshot.movesLeft} movs · {save.activeSnapshot.score.toLocaleString('es-ES')} pts ·{' '}
                    {formatSavedTime(save.activeSnapshot.savedAt)}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onContinueSnapshot}
                      className="toy-cta-primary text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                    >
                      Continuar partida
                    </button>
                    <button
                      type="button"
                      onClick={onClearSnapshot}
                      className="py-2 px-3 rounded-xl bg-white/80 text-[#991B1B] text-xs font-bold hover:bg-white flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Borrar
                    </button>
                  </div>
                </div>
              )}

              <div className="border-t border-[#EFE3D2] pt-3 space-y-2.5">
                <div className="font-bold text-sm text-[#3B2518]">
                  Respaldo para pasar a otro dispositivo
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={onExportSave}
                    className="py-2.5 px-3 rounded-xl bg-[#D1FAE5] text-[#065F46] text-xs font-bold hover:bg-[#A7F3D0] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Descargar respaldo (.json)
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="py-2.5 px-3 rounded-xl bg-[#FEF3C7] text-[#92400E] text-xs font-bold hover:bg-[#FDE68A] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    Cargar respaldo (.json)
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onImportSaveFile(f);
                    e.currentTarget.value = '';
                  }}
                />
                <p className="text-[11px] text-[#8C6447] font-semibold">
                  No se requiere cuenta para jugar. Para guardar en la nube en el futuro, puedes usar Google Play Juegos en Android o Cuenta Google en web/multiplataforma.
                </p>
              </div>
            </div>
          )}
          {tab === 'general' && (
            <>
              <div className="flex items-center justify-between gap-3 py-2 border-b border-[#EFE3D2]">
                <div>
                  <div className="font-bold text-sm text-[#3B2518]">Efectos de sonido</div>
                  <div className="text-xs text-[#8C6447]">Pop, rebote y campanas de combo</div>
                </div>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    !save.muted ? 'bg-[#059669] text-white' : 'bg-[#E7D5BC] text-[#4B2E1E]'
                  }`}
                >
                  {save.muted ? 'Silenciado' : 'Activo'}
                </button>
              </div>

              <div className="py-2 border-b border-[#EFE3D2]">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div>
                    <div className="font-bold text-sm text-[#3B2518]">
                      Modo daltónico / alto contraste
                    </div>
                    <div className="text-xs text-[#8C6447]">
                      Agrega sellos geométricos y contornos firmes a cada juguete
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleColorblind}
                    className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer shrink-0 ${
                      save.colorblindMode ? 'bg-[#2563EB] text-white' : 'bg-[#E7D5BC] text-[#4B2E1E]'
                    }`}
                  >
                    {save.colorblindMode ? 'Activo' : 'Desactivado'}
                  </button>
                </div>

                {/* Vista previa en vivo de los 6 juguetes */}
                <div className="grid grid-cols-6 gap-2 bg-[#F6E9D7] rounded-2xl p-2.5">
                  {previewKinds.map((k) => (
                    <div key={k} className="flex flex-col items-center">
                      <div className="w-10 h-10">
                        <ToyPieceSvg kind={k} colorblindMode={save.colorblindMode} />
                      </div>
                      <span className="text-[10px] font-bold text-[#6D4226] truncate">
                        {save.colorblindMode ? TOY_META[k].shapeLabel : TOY_META[k].name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pase Sin Anuncios discreto */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <div>
                  <div className="font-bold text-sm text-[#3B2518] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#059669]" />
                    Pase Sin Anuncios
                  </div>
                  <div className="text-xs text-[#8C6447]">
                    {save.adFree
                      ? 'Ya está activo en este dispositivo.'
                      : 'Quita las pausas entre niveles para siempre.'}
                  </div>
                </div>
                {!save.adFree && (
                  <button
                    type="button"
                    onClick={onOpenShop}
                    className="toy-cta-blue text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    Ver tienda
                  </button>
                )}
              </div>
            </>
          )}

          {tab === 'dev' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7C4F32] bg-[#FEF3C7] p-3 rounded-xl">
                <Wrench className="w-4 h-4 shrink-0 text-[#D97706]" />
                Panel local para probar estados de usuario, anuncios y compras simuladas.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onToggleAdFree}
                  className="py-2.5 px-3 rounded-xl bg-[#F6E9D7] text-[#3B2518] text-xs font-bold hover:bg-[#FDE68A] cursor-pointer text-left"
                >
                  Estado Sin Anuncios: {save.adFree ? 'ACTIVO' : 'INACTIVO'}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateDevMode({ simulateAdError: !save.devMode.simulateAdError })}
                  className="py-2.5 px-3 rounded-xl bg-[#F6E9D7] text-[#3B2518] text-xs font-bold hover:bg-[#FDE68A] cursor-pointer text-left"
                >
                  Simular error de anuncio: {save.devMode.simulateAdError ? 'SÍ' : 'NO'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDevMode({ simulatePurchaseError: !save.devMode.simulatePurchaseError })
                  }
                  className="py-2.5 px-3 rounded-xl bg-[#F6E9D7] text-[#3B2518] text-xs font-bold hover:bg-[#FDE68A] cursor-pointer text-left"
                >
                  Simular error de compra: {save.devMode.simulatePurchaseError ? 'SÍ' : 'NO'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDevMode({ forceWeekendEvent: !save.devMode.forceWeekendEvent })
                  }
                  className="py-2.5 px-3 rounded-xl bg-[#F6E9D7] text-[#3B2518] text-xs font-bold hover:bg-[#FDE68A] cursor-pointer text-left"
                >
                  Forzar evento fin de semana: {save.devMode.forceWeekendEvent ? 'SÍ' : 'NO'}
                </button>
                <button
                  type="button"
                  onClick={onGrantBoosters}
                  className="py-2.5 px-3 rounded-xl bg-[#D1FAE5] text-[#065F46] text-xs font-bold hover:bg-[#A7F3D0] cursor-pointer text-left"
                >
                  +2 de cada booster
                </button>
                <button
                  type="button"
                  onClick={onUnlockAllPacks}
                  className="py-2.5 px-3 rounded-xl bg-[#DBEAFE] text-[#1E40AF] text-xs font-bold hover:bg-[#BFDBFE] cursor-pointer text-left"
                >
                  Desbloquear todos los packs
                </button>
                <button
                  type="button"
                  onClick={onResetCooldown}
                  className="py-2.5 px-3 rounded-xl bg-[#F6E9D7] text-[#3B2518] text-xs font-bold hover:bg-[#FDE68A] cursor-pointer text-left"
                >
                  Limpiar cooldown intersticial
                </button>
                <button
                  type="button"
                  onClick={onResetSave}
                  className="py-2.5 px-3 rounded-xl bg-[#FEE2E2] text-[#991B1B] text-xs font-bold hover:bg-[#FECACA] cursor-pointer text-left"
                >
                  Reiniciar todo el progreso
                </button>
                <button
                  type="button"
                  onClick={onPreviewFinale}
                  className="sm:col-span-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white text-xs sm:text-sm font-bold hover:brightness-105 cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  Probar celebración final (25 niveles)
                </button>
              </div>
            </div>
          )}

          {tab === 'guide' && (
            <div className="space-y-3 text-sm text-[#4B2E1E]">
              <p className="font-semibold">
                El juego separa la lógica de ingresos en dos archivos listos para producción:{' '}
                <code className="bg-[#F6E9D7] px-1.5 py-0.5 rounded text-xs">src/lib/adController.ts</code> y{' '}
                <code className="bg-[#F6E9D7] px-1.5 py-0.5 rounded text-xs">src/lib/billingController.ts</code>.
              </p>

              <div className="bg-[#F6E9D7] rounded-2xl p-3.5">
                <h3 className="font-bold text-[#3B2518]">1. Portales HTML5 (Poki, CrazyGames, GameDistribution)</h3>
                <p className="text-xs text-[#6D4226] mt-1">
                  Sustituye <code>showRewarded</code> y <code>showInterstitial</code> por el SDK del portal
                  (por ejemplo <code>PokiSDK.rewardedBreak()</code>) manteniendo los eventos <code>onRewardEarned</code> y{' '}
                  <code>onDismissed</code>.
                </p>
              </div>

              <div className="bg-[#F6E9D7] rounded-2xl p-3.5">
                <h3 className="font-bold text-[#3B2518]">2. Web propia (AdSense / H5 Games Ads + Stripe)</h3>
                <p className="text-xs text-[#6D4226] mt-1">
                  Conecta <code>adBreak(&#123; type: 'reward' &#125;)</code> en <code>AdSlotController</code> y redirige{' '}
                  <code>BillingController.purchase(sku)</code> a Stripe Checkout o Lemon Squeezy para validar el pase Sin Anuncios y packs.
                </p>
              </div>

              <div className="bg-[#F6E9D7] rounded-2xl p-3.5">
                <h3 className="font-bold text-[#3B2518]">3. Android (Google Play Billing + AdMob)</h3>
                <p className="text-xs text-[#6D4226] mt-1">
                  Empaqueta la build estática (<code>dist/</code>) con Capacitor y enlaza los plugins de AdMob y Play Billing
                  en ambos controladores usando los mismos SKU (<code>remove_ads</code>, <code>pack_retro</code>, etc.).
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===================== MODAL DE TIENDA ===================== */
export function ShopModal({
  save,
  onClose,
  onPurchase,
  onRestore,
}: {
  save: SaveData;
  onClose: () => void;
  onPurchase: (sku: string) => void;
  onRestore: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 bg-[#3B2518]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="animate-modal-enter bg-[#FFFDF9] rounded-3xl shadow-2xl max-w-lg w-full max-h-[88vh] flex flex-col border-2 border-[#E7D5BC] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFE3D2]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-[#059669]" />
            <h2 className="font-display font-bold text-2xl text-[#3B2518]">Tienda</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar tienda"
            className="h-9 w-9 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-3">
          {STORE_PRODUCTS.map((product) => {
            const owned =
              (product.type === 'ad_free' && save.adFree) ||
              (product.type === 'pack' &&
                product.packId &&
                save.unlockedPacks.includes(product.packId));

            return (
              <div
                key={product.sku}
                className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  product.featured
                    ? 'bg-[#FEF3C7] border-[#F59E0B]'
                    : 'bg-[#FFF7EC] border-[#E7D5BC]'
                }`}
              >
                <div>
                  <h3 className="font-display font-bold text-lg text-[#3B2518] leading-tight">
                    {product.title}
                  </h3>
                  <p className="text-xs text-[#6D4226] font-semibold mt-1">
                    {product.description}
                  </p>
                </div>

                {owned ? (
                  <div className="flex items-center gap-1 text-xs font-bold text-[#059669] shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Adquirido
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onPurchase(product.sku)}
                    className="toy-cta-primary text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {product.priceLabel}
                  </button>
                )}
              </div>
            );
          })}

          <div className="pt-2 flex items-center justify-between text-xs text-[#8C6447]">
            <span>Compras simuladas localmente en esta vista previa.</span>
            <button
              type="button"
              onClick={onRestore}
              className="font-bold underline hover:text-[#3B2518] cursor-pointer"
            >
              Restaurar compras
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================== MODAL DE SIMULADOR DE ANUNCIOS ===================== */
export function AdSimulatorModal({
  session,
  onComplete,
  onDismiss,
}: {
  session: ActiveAdSession;
  onComplete: () => void;
  onDismiss: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(session.durationSec);

  useEffect(() => {
    setSecondsLeft(session.durationSec);
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session.id, session.durationSec]);

  return (
    <div className="fixed inset-0 z-50 bg-[#1E140E]/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="animate-modal-enter bg-[#FFFDF9] rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border-2 border-[#E7D5BC]">
        <div className="text-xs font-bold text-[#9A633C] mb-2">
          {session.kind === 'rewarded' ? 'Simulador de anuncio recompensado' : 'Simulador de anuncio intersticial'}
        </div>
        <h3 className="font-display font-bold text-2xl text-[#3B2518] mb-2">
          {session.title}
        </h3>
        <p className="text-sm text-[#6D4226] font-semibold mb-5">
          {session.subtitle}
        </p>

        <div className="h-24 rounded-2xl bg-gradient-to-br from-[#FDE68A] via-[#FDBA74] to-[#F59E0B] flex flex-col items-center justify-center mb-5 shadow-inner">
          <div className="font-display font-bold text-3xl text-[#3B2518] tabular-nums">
            {secondsLeft > 0 ? `${secondsLeft} s` : '¡Listo!'}
          </div>
          <div className="text-xs font-bold text-[#78350F]">
            {secondsLeft > 0 ? 'Reproduciendo anuncio de prueba...' : 'Ya puedes cerrar y recibir tu premio'}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={secondsLeft > 0}
            onClick={onComplete}
            className={`font-display font-bold text-lg py-3 rounded-2xl transition-opacity ${
              secondsLeft > 0
                ? 'bg-[#D6C3A9] text-[#6D4226] cursor-not-allowed'
                : 'toy-cta-green text-white cursor-pointer'
            }`}
          >
            {session.kind === 'rewarded' ? 'Recibir recompensa' : 'Continuar'}
          </button>

          {session.kind === 'rewarded' && (
            <button
              type="button"
              onClick={onDismiss}
              className="py-2 text-xs font-bold text-[#8C6447] hover:text-[#3B2518] cursor-pointer"
            >
              Cerrar sin recompensa
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===================== MODAL DE RACHA DIARIA ===================== */
export function DailyStreakModal({
  streakCount,
  canClaim,
  onClaim,
  onClose,
}: {
  streakCount: number;
  canClaim: boolean;
  onClaim: () => void;
  onClose: () => void;
}) {
  const activeDay = canClaim ? (streakCount % 7) + 1 : Math.min(7, streakCount || 1);

  return (
    <div className="fixed inset-0 z-40 bg-[#3B2518]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="animate-modal-enter bg-[#FFFDF9] rounded-3xl max-w-md w-full p-6 text-center shadow-2xl border-2 border-[#E7D5BC]">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Flame className="w-7 h-7 text-[#EA580C]" />
          <h2 className="font-display font-bold text-2xl text-[#3B2518]">
            Racha diaria
          </h2>
        </div>
        <p className="text-sm text-[#6D4226] font-semibold mb-4">
          Vuelve cada día para sumar boosters gratis a tu caja de juguetes.
        </p>

        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-5">
          {DAILY_REWARDS.map((r) => {
            const claimed = !canClaim ? r.day <= activeDay : r.day < activeDay;
            const current = canClaim && r.day === activeDay;
            return (
              <div
                key={r.day}
                className={`rounded-xl p-2 border text-center ${
                  current
                    ? 'bg-[#FEF3C7] border-[#F59E0B] shadow-sm'
                    : claimed
                    ? 'bg-[#D1FAE5] border-[#10B981]'
                    : 'bg-[#F6E9D7] border-[#E7D5BC]'
                }`}
              >
                <div className="text-[11px] font-bold text-[#7C4F32]">D{r.day}</div>
                <div className="text-[10px] font-bold text-[#3B2518] mt-1 leading-tight">
                  {r.label}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-2">
          {canClaim ? (
            <button
              type="button"
              onClick={onClaim}
              className="toy-cta-primary text-white font-display font-bold text-lg py-3 rounded-2xl cursor-pointer"
            >
              Reclamar premio del día {activeDay}
            </button>
          ) : (
            <div className="text-sm font-bold text-[#059669] py-2">
              Ya reclamaste el premio de hoy.
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            className="py-2 text-xs font-bold text-[#8C6447] hover:text-[#3B2518] cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===================== MODAL DE TOAST ===================== */
export function ToastBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#3B2518] text-[#FFF7EC] font-bold text-sm px-5 py-3 rounded-2xl shadow-xl max-w-[92vw] text-center"
    >
      {message}
    </div>
  );
}

export function getBoosterLabel(kind: BoosterKind): string {
  switch (kind) {
    case 'hammer':
      return 'Martillo';
    case 'glove':
      return 'Guante';
    case 'shuffle':
      return 'Barajar';
    case 'extraMoves':
      return '+5 Movimientos';
  }
}
