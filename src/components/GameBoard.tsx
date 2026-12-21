import React, { useRef } from 'react';
import { ArrowDown, Lock } from 'lucide-react';
import { Cell, ParticleEvent } from '../types';
import { ToyPieceSvg } from './ToyPieceSvg';
import { ParticleLayer } from './ParticleLayer';

interface GameBoardProps {
  board: Cell[][];
  selected: { r: number; c: number } | null;
  hintPair: [{ r: number; c: number }, { r: number; c: number }] | null;
  shaking: boolean;
  colorblindMode: boolean;
  dropCols?: number[];
  activeBoosterActive: boolean;
  particleEvents: ParticleEvent[];
  particleVersion: number;
  onCellClick: (r: number, c: number) => void;
  onSwapDirection: (r: number, c: number, dr: number, dc: number) => void;
}

export function GameBoard({
  board,
  selected,
  hintPair,
  shaking,
  colorblindMode,
  dropCols = [],
  activeBoosterActive,
  particleEvents,
  particleVersion,
  onCellClick,
  onSwapDirection,
}: GameBoardProps) {
  const n = board.length;
  const pointerStartRef = useRef<{ r: number; c: number; x: number; y: number } | null>(null);
  const swipedRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent, r: number, c: number) => {
    pointerStartRef.current = { r, c, x: e.clientX, y: e.clientY };
    swipedRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointerStartRef.current || swipedRef.current) return;
    const { r, c, x, y } = pointerStartRef.current;
    const dx = e.clientX - x;
    const dy = e.clientY - y;
    const threshold = 22;
    if (Math.abs(dx) >= threshold || Math.abs(dy) >= threshold) {
      swipedRef.current = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        onSwapDirection(r, c, 0, dx > 0 ? 1 : -1);
      } else {
        onSwapDirection(r, c, dy > 0 ? 1 : -1, 0);
      }
      pointerStartRef.current = null;
    }
  };

  const handlePointerUp = () => {
    pointerStartRef.current = null;
  };

  const isHintCell = (r: number, c: number) =>
    Boolean(
      hintPair &&
        ((hintPair[0].r === r && hintPair[0].c === c) ||
          (hintPair[1].r === r && hintPair[1].c === c))
    );

  return (
    <div className="w-full max-w-[540px] mx-auto px-2 sm:px-0">
      <div
        className={`toy-wood-frame p-2.5 sm:p-3.5 rounded-[26px] ${
          shaking ? 'animate-toy-shake' : ''
        }`}
      >
        <div
          className="relative aspect-square w-full bg-[#3E271A]/35 rounded-2xl overflow-hidden select-none touch-none"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          role="grid"
          aria-label="Tablero de Toy Crush"
        >
          <ParticleLayer
            events={particleEvents}
            eventVersion={particleVersion}
            gridSize={n}
          />

          <div
            className="grid w-full h-full gap-1 p-1"
            style={{
              gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${n}, minmax(0, 1fr))`,
            }}
          >
            {board.map((row, r) =>
              row.map((cell, c) => {
                if (cell.hole) {
                  return <div key={`${r}-${c}`} className="rounded-lg bg-transparent" aria-hidden="true" />;
                }

                const isSelected = selected?.r === r && selected?.c === c;
                const isHint = isHintCell(r, c) && !selected;
                const isLight = (r + c) % 2 === 0;

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    role="gridcell"
                    aria-label={`Celda fila ${r + 1} columna ${c + 1}`}
                    onPointerDown={(e) => handlePointerDown(e, r, c)}
                    onClick={() => {
                      if (!swipedRef.current) onCellClick(r, c);
                    }}
                    className={`relative rounded-xl transition-transform duration-150 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047] ${
                      cell.mat === 2
                        ? 'bg-gradient-to-br from-[#FBBF24] to-[#D97706] shadow-inner ring-2 ring-[#FEF08A]/70'
                        : cell.mat === 1
                        ? 'bg-gradient-to-br from-[#FDE68A] to-[#F59E0B]/80 shadow-inner'
                        : isLight
                        ? 'bg-[#FFF5E6]/92'
                        : 'bg-[#F0DFC6]/92'
                    } ${
                      isSelected
                        ? 'ring-3 ring-[#FACC15] scale-[1.06] z-20 shadow-lg'
                        : activeBoosterActive
                        ? 'hover:ring-2 hover:ring-[#FB923C]'
                        : ''
                    }`}
                  >
                    {/* Caja de cartón (1 o 2 golpes) */}
                    {cell.box > 0 && (
                      <div
                        className={`absolute inset-[2px] rounded-lg border-2 flex items-center justify-center ${
                          cell.box === 2
                            ? 'bg-gradient-to-br from-[#C88A55] to-[#9A633C] border-[#5C3114]'
                            : 'bg-gradient-to-br from-[#DDA979] to-[#B47A4B] border-[#6D4226]'
                        }`}
                      >
                        {/* Cinta cruzada */}
                        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[22%] bg-[#FDE68A]/70" />
                        {cell.box === 2 && (
                          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[18%] bg-[#FDE68A]/55" />
                        )}
                        {cell.box === 1 && (
                          <svg viewBox="0 0 32 32" className="w-full h-full opacity-55">
                            <path d="M5 7 L14 14 L11 19 L21 25" stroke="#3B2518" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                          </svg>
                        )}
                      </div>
                    )}

                    {/* Pieza de juguete */}
                    {cell.box === 0 && cell.tile && (
                      <div
                        key={cell.tile.id}
                        className={`w-[88%] h-[88%] pointer-events-none ${
                          cell.tile.clearing
                            ? 'animate-toy-pop'
                            : cell.tile.spawning
                            ? 'animate-toy-spawn'
                            : isHint
                            ? 'animate-toy-hint'
                            : ''
                        }`}
                      >
                        <ToyPieceSvg
                          kind={cell.tile.kind}
                          special={cell.tile.special}
                          isDropItem={cell.tile.isDropItem}
                          colorblindMode={colorblindMode}
                        />
                      </div>
                    )}

                    {/* Cinta / burbuja alrededor de la pieza */}
                    {cell.ribbon && (
                      <div
                        className="pointer-events-none absolute inset-[2px] rounded-xl border-[3px] border-[#38BDF8]/90 bg-[#E0F2FE]/25"
                        aria-label="Envuelto en cinta"
                      >
                        <div className="absolute top-1 left-1 w-2.5 h-1.5 rounded-full bg-white/80 -rotate-25" />
                      </div>
                    )}

                    {/* Candado / resorte bloqueado */}
                    {cell.locked && (
                      <div
                        className="pointer-events-none absolute inset-0 rounded-xl border-[3px] border-[#475569]/90 bg-[#0F172A]/20 flex items-end justify-end p-0.5"
                        aria-label="Resorte bloqueado"
                      >
                        <div className="w-5 h-5 rounded-md bg-[#334155] text-[#FDE047] flex items-center justify-center shadow">
                          <Lock className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Flechas de salida para niveles con regalos que deben bajar al fondo */}
        {dropCols.length > 0 && (
          <div
            className="grid gap-1 px-1 pt-1"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: n }).map((_, col) => (
              <div key={col} className="flex justify-center">
                {dropCols.includes(col) && (
                  <ArrowDown className="w-4 h-4 text-[#FDE047] animate-bounce" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
