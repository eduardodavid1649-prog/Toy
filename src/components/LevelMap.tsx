import {
  Award,
  Clock,
  Flame,
  Gift,
  Heart,
  Home,
  Lock,
  PlayCircle,
  Settings,
  ShoppingBag,
  Star,
} from 'lucide-react';
import {
  LEVELS_CONFIG,
  THEME_PACKS,
  getGlobalLevelNumber,
  getTotalStars,
} from '../data/levelsConfig';
import { LevelConfig, PackId, SaveData } from '../types';
import { formatCountdown, isWeekendEventActive } from '../lib/storage';

interface LevelMapProps {
  save: SaveData;
  activePack: PackId | 'all';
  lifeCountdownMs: number;
  dailyCanClaim: boolean;
  onSelectPack: (pack: PackId | 'all') => void;
  onStartLevel: (level: LevelConfig) => void;
  onBackHome: () => void;
  onOpenShelf: () => void;
  onOpenShop: () => void;
  onOpenSettings: () => void;
  onOpenDaily: () => void;
  onRefillLifeAd: () => void;
  onBuyPack: (sku: string) => void;
  onUnlockPackStars: (packId: PackId) => void;
  onTempUnlockLevelAd: (levelId: number) => void;
}

export function LevelMap({
  save,
  activePack,
  lifeCountdownMs,
  dailyCanClaim,
  onSelectPack,
  onStartLevel,
  onBackHome,
  onOpenShelf,
  onOpenShop,
  onOpenSettings,
  onOpenDaily,
  onRefillLifeAd,
  onBuyPack,
  onUnlockPackStars,
  onTempUnlockLevelAd,
}: LevelMapProps) {
  const totalStars = getTotalStars(save.levels);
  const completedCount = LEVELS_CONFIG.filter((l) => save.levels[l.id]?.completed).length;
  const currentPack =
    activePack === 'all' ? null : THEME_PACKS.find((p) => p.id === activePack) ?? THEME_PACKS[0];
  const visibleLevels =
    activePack === 'all'
      ? LEVELS_CONFIG
      : LEVELS_CONFIG.filter((l) => l.packId === activePack).sort((a, b) => a.order - b.order);
  const packOwned = currentPack
    ? currentPack.free || save.unlockedPacks.includes(currentPack.id)
    : true;
  const weekendActive = isWeekendEventActive(save);

  const isLevelPlayable = (level: LevelConfig): boolean => {
    const tempExpiry = save.tempUnlockedLevels[level.id];
    const tempActive = typeof tempExpiry === 'number' && tempExpiry > Date.now();
    if (tempActive) return true;

    const globalIdx = LEVELS_CONFIG.findIndex((l) => l.id === level.id);
    if (globalIdx <= 0) return true;

    const prevGlobal = LEVELS_CONFIG[globalIdx - 1];
    if (prevGlobal && save.levels[prevGlobal.id]?.completed) return true;

    const pack = THEME_PACKS.find((p) => p.id === level.packId);
    const ownsPack = Boolean(pack && !pack.free && save.unlockedPacks.includes(pack.id));
    if (ownsPack && level.order === 1) return true;

    return false;
  };

  return (
    <div className="min-h-screen bg-[#FFF7EC] pb-16">
      {/* Encabezado limpio */}
      <header className="sticky top-0 z-20 bg-[#FFF7EC]/95 backdrop-blur border-b border-[#E7D5BC]">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Inicio"
              title="Volver al menú principal"
              className="px-3 h-10 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A] transition-colors flex items-center justify-center gap-1.5 font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <Home className="w-4 h-4 text-[#EA580C]" />
              <span className="hidden sm:inline">Inicio</span>
            </button>
            <h1 className="font-display font-bold text-2xl text-[#3B2518] whitespace-nowrap">
              Toy Crush
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenShelf}
              className="px-3 py-2 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A] text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Award className="w-4 h-4 text-[#D97706]" />
              <span className="hidden sm:inline">Vitrina</span>
            </button>
            <button
              type="button"
              onClick={onOpenShop}
              className="px-3 py-2 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A] text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 text-[#059669]" />
              <span className="hidden sm:inline">Tienda</span>
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Ajustes"
              className="h-10 w-10 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A] flex items-center justify-center cursor-pointer"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-5">
        {/* Tira de Vidas, Estrellas, Progreso y Racha Diaria */}
        <section className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFDF9] rounded-2xl p-4 shadow-sm border border-[#E7D5BC] mb-5">
          <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-[#3B2518]">
            <div className="flex items-center gap-1.5">
              <Heart className="w-5 h-5 text-[#E11D48] fill-[#FB7185]" />
              <span className="tabular-nums">
                {save.lives}/{save.maxLives} vidas
              </span>
              {save.lives < save.maxLives && lifeCountdownMs > 0 && (
                <span className="text-xs text-[#9A633C] tabular-nums">
                  · +1 en {formatCountdown(lifeCountdownMs)}
                </span>
              )}
            </div>

            <span aria-hidden="true" className="text-[#D6C3A9]">·</span>

            <div className="flex items-center gap-1.5">
              <Star className="w-5 h-5 text-[#D97706] fill-[#FACC15]" />
              <span className="tabular-nums">{totalStars} estrellas</span>
            </div>

            <span aria-hidden="true" className="text-[#D6C3A9]">·</span>

            <div className="flex items-center gap-1.5 text-[#059669]">
              <Award className="w-4 h-4" />
              <span className="tabular-nums">
                {completedCount}/{LEVELS_CONFIG.length} niveles
              </span>
            </div>

            <span aria-hidden="true" className="text-[#D6C3A9]">·</span>

            <button
              type="button"
              onClick={onOpenDaily}
              className={`flex items-center gap-1.5 cursor-pointer hover:underline ${
                dailyCanClaim ? 'text-[#EA580C]' : 'text-[#6D4226]'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span className="tabular-nums">
                Racha día {save.dailyStreak.count}
                {dailyCanClaim ? ' (Reclamar)' : ''}
              </span>
            </button>
          </div>

          {save.lives < save.maxLives && (
            <button
              type="button"
              onClick={onRefillLifeAd}
              className="toy-cta-green text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <PlayCircle className="w-4 h-4" />
              Recargar 1 vida
            </button>
          )}
        </section>

        {/* Evento de fin de semana / Caja misteriosa */}
        {weekendActive && (
          <section className="mb-5 rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white p-4 shadow-md flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Gift className="w-8 h-8 shrink-0" />
              <div>
                <h2 className="font-display font-bold text-lg leading-tight">
                  Fin de semana de Caja Misteriosa
                </h2>
                <p className="text-sm text-[#FEF3C7] font-semibold">
                  Juega el nivel 5 o el 10 para abrir cajas con boosters gratis.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Selector de todos los 25 niveles o mundos temáticos */}
        <section className="mb-5">
          <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Mundos de Toy Crush">
            <button
              type="button"
              role="tab"
              aria-selected={activePack === 'all'}
              onClick={() => onSelectPack('all')}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                activePack === 'all'
                  ? 'bg-[#4B2E1E] text-[#FFF7EC] shadow-sm'
                  : 'bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A]'
              }`}
            >
              Todos ({LEVELS_CONFIG.length})
            </button>
            {THEME_PACKS.map((pack) => {
              const selected = pack.id === activePack;
              const owned = pack.free || save.unlockedPacks.includes(pack.id);
              return (
                <button
                  key={pack.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectPack(pack.id)}
                  className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-[#4B2E1E] text-[#FFF7EC] shadow-sm'
                      : 'bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A]'
                  }`}
                >
                  {!owned && <Lock className="w-3.5 h-3.5 opacity-80" />}
                  {pack.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Tarjeta informativa del Pack Temático cuando se filtra uno */}
        {currentPack && !currentPack.free && (
          <section className="mb-6 bg-[#FFFDF9] rounded-2xl overflow-hidden shadow-sm border border-[#E7D5BC] grid grid-cols-1 sm:grid-cols-[220px_1fr]">
            <div className="relative h-44 sm:h-auto bg-[#F6E9D7]">
              {currentPack.image && (
                <img
                  src={currentPack.image}
                  alt={currentPack.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="p-5 flex flex-col justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-2xl text-[#3B2518]">
                  {currentPack.name}
                </h2>
                <p className="text-sm text-[#6D4226] font-semibold mt-1">
                  {currentPack.subtitle}
                </p>
                {!packOwned && (
                  <p className="text-xs font-bold text-[#9A633C] mt-2 tabular-nums">
                    Avanza completando el nivel anterior o desbloquéalo antes
                    {currentPack.unlockStars
                      ? ` (${totalStars}/${currentPack.unlockStars} estrellas)`
                      : ''}
                    .
                  </p>
                )}
              </div>

              {!packOwned ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  {currentPack.sku && (
                    <button
                      type="button"
                      onClick={() => onBuyPack(currentPack.sku!)}
                      className="toy-cta-primary text-white text-sm font-bold px-5 py-2.5 rounded-xl cursor-pointer whitespace-nowrap"
                    >
                      Abrir ya · {currentPack.priceLabel}
                    </button>
                  )}
                  {currentPack.unlockStars && totalStars >= currentPack.unlockStars && (
                    <button
                      type="button"
                      onClick={() => onUnlockPackStars(currentPack.id)}
                      className="toy-cta-green text-white text-sm font-bold px-4 py-2.5 rounded-xl cursor-pointer whitespace-nowrap"
                    >
                      Abrir con {currentPack.unlockStars} estrellas
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-sm font-bold text-[#059669]">
                  Pack desbloqueado · Disfruta sus {visibleLevels.length} niveles
                </div>
              )}
            </div>
          </section>
        )}

        {/* Cuadrícula de Niveles (1 al 25 en vista Todos) */}
        <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          {visibleLevels.map((level) => {
            const prog = save.levels[level.id];
            const playable = isLevelPlayable(level);
            const stars = prog?.stars ?? 0;
            const globalNum = getGlobalLevelNumber(level.id);
            const packName = THEME_PACKS.find((p) => p.id === level.packId)?.name ?? '';
            const tempExpiry = save.tempUnlockedLevels[level.id];
            const tempActive = typeof tempExpiry === 'number' && tempExpiry > Date.now();

            return (
              <div
                key={level.id}
                className={`rounded-2xl p-4 border transition-all flex flex-col justify-between min-h-[152px] ${
                  playable
                    ? 'bg-[#FFFDF9] border-[#E7D5BC] shadow-sm hover:-translate-y-0.5 hover:shadow-md'
                    : 'bg-[#F3E7D6] border-[#DFCCB3] opacity-85'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`font-display font-bold text-2xl tabular-nums leading-none ${
                      playable ? 'text-[#EA580C]' : 'text-[#9A7A5E]'
                    }`}
                  >
                    {globalNum}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {level.mysteryChallenge && (
                      <span title="Incluye Caja Misteriosa" className="text-[#D97706] mr-0.5">
                        <Gift className="w-4 h-4" />
                      </span>
                    )}
                    {level.isEvent && (
                      <span title="Nivel con cronómetro" className="text-[#2563EB] mr-0.5">
                        <Clock className="w-4 h-4" />
                      </span>
                    )}
                    {!playable && <Lock className="w-4 h-4 text-[#9A7A5E]" />}
                  </div>
                </div>

                <div className="my-2">
                  <h3 className="font-bold text-sm text-[#3B2518] leading-snug line-clamp-2">
                    {level.name}
                  </h3>
                  <div className="text-[11px] text-[#8C6447] font-semibold mt-0.5 tabular-nums truncate">
                    {activePack === 'all' ? `${packName} · ` : ''}
                    {level.moves} movs{level.timeLimitSec ? ` · ${level.timeLimitSec}s` : ''}
                  </div>
                </div>

                {playable ? (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            stars >= s
                              ? 'text-[#D97706] fill-[#FACC15]'
                              : 'text-[#D6C3A9] fill-[#EDE0CE]'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartLevel(level)}
                      className="toy-cta-primary text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      {tempActive ? 'Pase' : prog?.completed ? 'Repetir' : 'Jugar'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onTempUnlockLevelAd(level.id)}
                    className="w-full py-1.5 px-2 rounded-lg bg-[#E7D5BC] hover:bg-[#FDE68A] text-[#4B2E1E] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    Pase temporal
                  </button>
                )}
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
