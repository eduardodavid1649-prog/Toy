import { useState } from 'react';
import { ArrowLeft, Home, Lock } from 'lucide-react';
import { COLLECTIBLE_TOYS } from '../data/levelsConfig';
import { SaveData } from '../types';
import { CollectibleToySvg } from './ToyPieceSvg';
import { soundManager } from '../lib/sound';

interface TrophyShelfProps {
  save: SaveData;
  onBack: () => void;
  onGoHome: () => void;
}

export function TrophyShelf({ save, onBack, onGoHome }: TrophyShelfProps) {
  const [bouncingId, setBouncingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const unlockedCount = COLLECTIBLE_TOYS.filter((t) => t.checkUnlocked(save)).length;
  const selectedToy = COLLECTIBLE_TOYS.find((t) => t.id === selectedId) ?? null;

  const handleTapToy = (id: string, unlocked: boolean) => {
    setSelectedId(id);
    if (unlocked) {
      soundManager.playBounce();
      setBouncingId(id);
      window.setTimeout(() => {
        setBouncingId((curr) => (curr === id ? null : curr));
      }, 680);
    } else {
      soundManager.playTap();
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF7EC] pb-16">
      <header className="sticky top-0 z-20 bg-[#FFF7EC]/95 backdrop-blur border-b border-[#E7D5BC]">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Volver"
              className="h-10 w-10 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A] flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display font-bold text-2xl text-[#3B2518] leading-tight">
                Vitrina de Juguetes
              </h1>
              <p className="text-xs font-bold text-[#9A633C] tabular-nums">
                {unlockedCount}/{COLLECTIBLE_TOYS.length} juguetes coleccionados
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoHome}
            className="px-3.5 py-2 rounded-xl bg-[#F6E9D7] text-[#4B2E1E] hover:bg-[#FDE68A] text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4 text-[#EA580C]" />
            Inicio
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-6">
        <p className="text-sm font-semibold text-[#6D4226] mb-5">
          Toca cualquier juguete desbloqueado en tu estantería para verlo rebotar.
        </p>

        {/* Estantería de madera en 2 repisas */}
        <div className="toy-wood-frame rounded-3xl p-4 sm:p-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {COLLECTIBLE_TOYS.map((toy) => {
              const unlocked = toy.checkUnlocked(save);
              const bouncing = bouncingId === toy.id;
              return (
                <button
                  key={toy.id}
                  type="button"
                  onClick={() => handleTapToy(toy.id, unlocked)}
                  className="group relative flex flex-col items-center justify-end pt-4 pb-3 px-2 rounded-2xl bg-[#4E2F1B]/35 hover:bg-[#4E2F1B]/50 transition-colors cursor-pointer"
                >
                  <div className={bouncing ? 'animate-toy-bounce-shelf' : 'group-hover:scale-105 transition-transform'}>
                    <CollectibleToySvg toyType={toy.toyType} unlocked={unlocked} className="w-20 h-20" />
                  </div>
                  {/* Repisa inferior */}
                  <div className="w-full h-2.5 rounded-full bg-gradient-to-b from-[#D99B66] to-[#9A633C] shadow mt-1 mb-2" />
                  <div className="flex items-center gap-1 text-xs font-bold text-[#FFF7EC] text-center leading-tight">
                    {!unlocked && <Lock className="w-3 h-3 shrink-0 opacity-80" />}
                    <span>{toy.name}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detalle del juguete seleccionado */}
        {selectedToy && (
          <div className="mt-6 bg-[#FFFDF9] rounded-2xl p-5 border border-[#E7D5BC] shadow-sm flex flex-col sm:flex-row items-center gap-4">
            <CollectibleToySvg
              toyType={selectedToy.toyType}
              unlocked={selectedToy.checkUnlocked(save)}
              className="w-20 h-20 shrink-0"
            />
            <div className="text-center sm:text-left">
              <h2 className="font-display font-bold text-xl text-[#3B2518]">
                {selectedToy.name}
              </h2>
              <p className="text-sm text-[#6D4226] font-semibold mt-1">
                {selectedToy.description}
              </p>
              <p
                className={`text-xs font-bold mt-2 ${
                  selectedToy.checkUnlocked(save) ? 'text-[#059669]' : 'text-[#9A3412]'
                }`}
              >
                {selectedToy.checkUnlocked(save)
                  ? 'Desbloqueado en tu vitrina'
                  : `Cómo conseguirlo: ${selectedToy.unlockCondition}`}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
