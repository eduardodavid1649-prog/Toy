import { SpecialKind, ToyKind } from '../types';
import { TOY_META } from '../data/levelsConfig';
import { ToyPieceSvg } from './ToyPieceSvg';

export interface BigMatchShowcaseData {
  id: number;
  kind: ToyKind;
  special: SpecialKind;
  matchSize: number;
  title: string;
  subtitle: string;
  isMegaCombo?: boolean;
}

interface BigMatchShowcaseProps {
  data: BigMatchShowcaseData | null;
  colorblindMode: boolean;
}

/**
 * Celebración visual impactante cuando el jugador hace una unión grande
 * (4 en línea, L/T, 2x2, 5+ en línea o combinación entre especiales).
 * Muestra el personaje exacto en gran tamaño con rayos cómic, onda expansiva y estrellas.
 */
export function BigMatchShowcase({ data, colorblindMode }: BigMatchShowcaseProps) {
  if (!data) return null;

  const meta = TOY_META[data.kind];
  const rayColor = data.special === 'rainbow' || data.isMegaCombo ? '#FACC15' : meta.color;

  return (
    <div
      key={data.id}
      className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center overflow-hidden"
      aria-live="polite"
    >
      {/* Destello radial cálido sin tapar todo el tablero */}
      <div
        className="animate-big-match-flash absolute inset-0"
        style={{
          background: `radial-gradient(circle at center, ${rayColor}55 0%, ${rayColor}22 32%, transparent 65%)`,
        }}
      />

      {/* Onda de choque expansiva */}
      <div
        className="animate-shockwave-ring absolute w-40 h-40 sm:w-52 sm:h-52 rounded-full border-[6px]"
        style={{ borderColor: '#FFFFFF' }}
      />
      <div
        className="animate-shockwave-ring-delay absolute w-36 h-36 sm:w-48 sm:h-48 rounded-full border-[5px]"
        style={{ borderColor: rayColor }}
      />

      {/* Contenedor central del personaje gigante */}
      <div className="animate-big-match-stage relative flex flex-col items-center justify-center">
        {/* Rayos tipo cómic girando detrás del personaje */}
        <svg
          viewBox="0 0 240 240"
          className="animate-sunburst-spin absolute w-64 h-64 sm:w-80 sm:h-80 opacity-95 drop-shadow-lg"
          aria-hidden="true"
        >
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 360) / 12;
            const fill = i % 2 === 0 ? '#FEF08A' : rayColor;
            return (
              <polygon
                key={i}
                points="120,120 102,4 138,4"
                fill={fill}
                fillOpacity={i % 2 === 0 ? 0.92 : 0.78}
                transform={`rotate(${angle} 120 120)`}
              />
            );
          })}
          <circle cx="120" cy="120" r="64" fill="#FFFFFF" fillOpacity="0.92" />
        </svg>

        {/* Estrellas de impacto alrededor del personaje */}
        <svg
          viewBox="0 0 240 240"
          className="absolute w-64 h-64 sm:w-80 sm:h-80"
          aria-hidden="true"
        >
          {[
            { x: 34, y: 66, s: 1.05, c: '#FDE047' },
            { x: 206, y: 58, s: 1.15, c: '#FFFFFF' },
            { x: 42, y: 178, s: 0.9, c: '#FFFFFF' },
            { x: 200, y: 170, s: 1.0, c: '#FDE047' },
            { x: 120, y: 22, s: 0.85, c: '#FFFFFF' },
          ].map((st, idx) => (
            <g key={idx} transform={`translate(${st.x}, ${st.y}) scale(${st.s})`}>
              <polygon
                points="0,-14 4,-4 14,0 4,4 0,14 -4,4 -14,0 -4,-4"
                fill={st.c}
                stroke="#3B2518"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>
          ))}
        </svg>

        {/* Personaje protagonista en gran formato */}
        <div className="relative z-10 w-32 h-32 sm:w-40 sm:h-40 drop-shadow-[0_12px_20px_rgba(59,37,24,0.5)]">
          <ToyPieceSvg
            kind={data.kind}
            special={data.isMegaCombo ? 'rainbow' : data.special}
            colorblindMode={colorblindMode}
            className="w-full h-full"
          />
        </div>

        {/* Cartel de impacto */}
        <div className="animate-banner-slam relative z-20 -mt-2 px-5 py-1.5 rounded-2xl bg-[#3B2518] border-[3px] border-[#FDE047] shadow-[0_6px_0_rgba(59,37,24,0.45)] text-center">
          <div className="font-display font-bold text-2xl sm:text-3xl text-[#FEF08A] leading-none tracking-tight whitespace-nowrap">
            {data.title}
          </div>
          <div className="text-xs sm:text-sm font-bold text-[#FFF7EC] mt-0.5 whitespace-nowrap">
            {data.subtitle}
          </div>
        </div>
      </div>
    </div>
  );
}
