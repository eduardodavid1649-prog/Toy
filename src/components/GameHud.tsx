import {
  Clock,
  Hammer,
  Hand,
  Home,
  Pause,
  Plus,
  Save,
  Shuffle,
  Star,
  Volume2,
  VolumeX,
  PlayCircle,
  Gift,
} from 'lucide-react';
import { BoosterKind, LevelConfig, LevelObjective } from '../types';
import { ToyPieceSvg } from './ToyPieceSvg';
import { formatCountdown } from '../lib/storage';
import { getGlobalLevelNumber } from '../data/levelsConfig';

interface GameHudProps {
  level: LevelConfig;
  movesLeft: number;
  timeLeftSec: number | null;
  score: number;
  objectiveProgress: number[];
  mysteryProgress: number;
  mysteryClaimed: boolean;
  boosters: Record<BoosterKind, number>;
  activeBooster: BoosterKind | null;
  muted: boolean;
  colorblindMode: boolean;
  onPause: () => void;
  onGoHome: () => void;
  onSaveGame: () => void;
  onToggleMute: () => void;
  onUseBooster: (kind: BoosterKind) => void;
  onWatchAdForBooster: (kind: BoosterKind) => void;
}

function ObjectiveIcon({ obj, colorblindMode }: { obj: LevelObjective; colorblindMode: boolean }) {
  if (obj.type === 'collect' && obj.toyKind) {
    return (
      <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0">
        <ToyPieceSvg kind={obj.toyKind} colorblindMode={colorblindMode} />
      </div>
    );
  }
  if (obj.type === 'drop_item') {
    return (
      <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0">
        <ToyPieceSvg kind="block" isDropItem />
      </div>
    );
  }
  if (obj.type === 'clear_mat') {
    return (
      <div
        className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] border-2 border-[#92400E] shrink-0"
        title="Tapete"
      />
    );
  }
  if (obj.type === 'clear_box') {
    return (
      <div
        className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#C88A55] border-2 border-[#6D4226] shrink-0 relative"
        title="Caja de cartón"
      >
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 bg-[#FDE68A]/80" />
      </div>
    );
  }
  return <Star className="w-6 h-6 text-[#F59E0B] fill-[#FDE047] shrink-0" />;
}

export function GameHud({
  level,
  movesLeft,
  timeLeftSec,
  score,
  objectiveProgress,
  mysteryProgress,
  mysteryClaimed,
  boosters,
  activeBooster,
  muted,
  colorblindMode,
  onPause,
  onGoHome,
  onSaveGame,
  onToggleMute,
  onUseBooster,
  onWatchAdForBooster,
}: GameHudProps) {
  const [s1, s2, s3] = level.starThresholds;
  const pct = Math.min(100, (score / s3) * 100);
  const lowMoves = movesLeft <= 5;
  const lowTime = timeLeftSec !== null && timeLeftSec <= 15;

  return (
    <div className="w-full max-w-[540px] mx-auto px-2 sm:px-0">
      {/* HUD Superior */}
      <header className="bg-[#FFFDF9] rounded-2xl shadow-md px-3 sm:px-4 py-2.5 mb-2.5 border border-[#E7D5BC]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={onGoHome}
              aria-label="Inicio"
              title="Volver al menú principal"
              className="h-10 w-10 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A] transition-colors flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Home className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label="Pausar juego"
              className="h-10 w-10 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A] transition-colors flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Pause className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onSaveGame}
              aria-label="Guardar partida"
              title="Guardar partida actual"
              className="h-10 w-10 rounded-xl bg-[#E0F2FE] text-[#0369A1] hover:bg-[#BAE6FD] transition-colors flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Save className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#9A633C] leading-tight truncate">
                Nivel {getGlobalLevelNumber(level.id)} · {level.name}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-lg text-[#3B2518] tabular-nums leading-tight">
                  {score.toLocaleString('es-ES')}
                </span>
                <div className="flex items-center gap-0.5">
                  {[s1, s2, s3].map((th, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        score >= th
                          ? 'text-[#D97706] fill-[#FACC15]'
                          : 'text-[#D6C3A9] fill-[#EDE0CE]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {timeLeftSec !== null && (
              <div
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-display font-bold text-base tabular-nums ${
                  lowTime
                    ? 'bg-[#FEE2E2] text-[#B91C1C]'
                    : 'bg-[#EFF6FF] text-[#1D4ED8]'
                }`}
              >
                <Clock className="w-4 h-4" />
                {formatCountdown(timeLeftSec * 1000)}
              </div>
            )}
            <div
              className={`px-3 py-1 rounded-xl text-center min-w-[64px] ${
                lowMoves
                  ? 'bg-[#DC2626] text-white'
                  : 'bg-[#4B2E1E] text-[#FFF7EC]'
              }`}
              aria-label={`${movesLeft} movimientos restantes`}
            >
              <div className="font-display font-bold text-2xl leading-none tabular-nums">
                {movesLeft}
              </div>
              <div className="text-[11px] font-bold opacity-90 leading-tight">movs</div>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Activar sonido' : 'Silenciar'}
              className="h-10 w-10 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A] transition-colors flex items-center justify-center cursor-pointer"
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Barra fina de progreso hacia 3 estrellas */}
        <div className="h-2 w-full bg-[#EFE3D2] rounded-full overflow-hidden mb-2">
          <div
            className="h-full bg-gradient-to-r from-[#F59E0B] via-[#FACC15] to-[#10B981] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Objetivos */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
          {level.objectives.map((obj, idx) => {
            const current = objectiveProgress[idx] ?? 0;
            const remaining = Math.max(0, obj.target - current);
            const done = remaining === 0;
            return (
              <div
                key={idx}
                className={`flex items-center gap-1.5 text-sm font-bold ${
                  done ? 'text-[#059669]' : 'text-[#3B2518]'
                }`}
              >
                <ObjectiveIcon obj={obj} colorblindMode={colorblindMode} />
                <span className="tabular-nums">
                  {done ? 'Listo' : `${remaining} ${obj.label.toLowerCase()}`}
                </span>
              </div>
            );
          })}
        </div>

        {/* Desafío secundario de Caja Misteriosa (solo en niveles 5, 10, etc.) */}
        {level.mysteryChallenge && (
          <div className="mt-2 pt-2 border-t border-[#EFE3D2] flex items-center justify-between gap-2 text-xs font-bold text-[#6D4226]">
            <div className="flex items-center gap-1.5 min-w-0">
              <Gift className="w-4 h-4 text-[#D97706] shrink-0" />
              <span className="truncate">{level.mysteryChallenge.description}</span>
            </div>
            <span className="tabular-nums shrink-0 text-[#9A3412]">
              {mysteryClaimed
                ? 'Abierta'
                : `${Math.min(mysteryProgress, level.mysteryChallenge.target)}/${level.mysteryChallenge.target}`}
            </span>
          </div>
        )}
      </header>
    </div>
  );
}

export function GameBoosterBar({
  boosters,
  activeBooster,
  onUseBooster,
  onWatchAdForBooster,
}: Pick<GameHudProps, 'boosters' | 'activeBooster' | 'onUseBooster' | 'onWatchAdForBooster'>) {
  const items: Array<{ kind: BoosterKind; label: string; icon: typeof Hammer; hint: string }> = [
    { kind: 'hammer', label: 'Martillo', icon: Hammer, hint: 'Rompe 1 pieza o caja' },
    { kind: 'glove', label: 'Guante', icon: Hand, hint: 'Cambia 2 piezas gratis' },
    { kind: 'shuffle', label: 'Barajar', icon: Shuffle, hint: 'Mezcla el tablero' },
    { kind: 'extraMoves', label: '+5 Movs', icon: Plus, hint: 'Suma 5 movimientos' },
  ];

  return (
    <div className="w-full max-w-[540px] mx-auto px-2 sm:px-0 mt-2.5">
      {activeBooster && (
        <div className="text-center text-xs font-bold text-[#9A3412] bg-[#FEF3C7] rounded-xl py-1.5 px-3 mb-2">
          {activeBooster === 'hammer'
            ? 'Toca una pieza, caja o candado para golpearlo con el martillo.'
            : 'Toca dos juguetes adyacentes para intercambiarlos sin gastar turno.'}
        </div>
      )}

      <div className="grid grid-cols-4 gap-2">
        {items.map(({ kind, label, icon: Icon }) => {
          const count = boosters[kind] ?? 0;
          const isActive = activeBooster === kind;
          return (
            <button
              key={kind}
              type="button"
              onClick={() => (count > 0 ? onUseBooster(kind) : onWatchAdForBooster(kind))}
              className={`relative flex flex-col items-center justify-center rounded-2xl py-2 px-1 transition-all cursor-pointer min-h-[60px] ${
                isActive
                  ? 'bg-[#F59E0B] text-white shadow-md scale-[1.03]'
                  : count > 0
                  ? 'bg-[#FFFDF9] text-[#4B2E1E] border border-[#E7D5BC] shadow-sm hover:bg-[#FEF3C7]'
                  : 'bg-[#F6E9D7] text-[#7C4F32] border border-dashed border-[#C69362] hover:bg-[#FDE68A]/50'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-xs font-bold whitespace-nowrap">{label}</span>
              <span className="text-[11px] font-bold tabular-nums opacity-85 flex items-center gap-0.5">
                {count > 0 ? (
                  `x${count}`
                ) : (
                  <>
                    <PlayCircle className="w-3 h-3" /> Gratis
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
