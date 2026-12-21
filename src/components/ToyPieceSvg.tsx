import { SpecialKind, ToyKind } from '../types';

interface ToyPieceSvgProps {
  kind: ToyKind;
  special?: SpecialKind;
  isDropItem?: boolean;
  colorblindMode?: boolean;
  className?: string;
}

/**
 * Ilustraciones 2D estilo caricatura pulida para las 6 piezas base,
 * piezas especiales (Cohete H/V, Bomba de confeti, Trompo arcoíris),
 * regalos de descenso y sellos geométricos de alto contraste.
 */
export function ToyPieceSvg({
  kind,
  special = 'none',
  isDropItem = false,
  colorblindMode = false,
  className = 'w-full h-full',
}: ToyPieceSvgProps) {
  if (isDropItem) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label="Regalo objetivo">
        <defs>
          <linearGradient id="gift-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#BE123C" />
          </linearGradient>
          <linearGradient id="gift-ribbon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="57" rx="20" ry="4" fill="#3B2518" opacity="0.24" />
        <rect x="12" y="24" width="40" height="31" rx="6" fill="url(#gift-body)" stroke="#7F1D1D" strokeWidth="2.4" />
        <rect x="9" y="18" width="46" height="10" rx="4" fill="#F43F5E" stroke="#7F1D1D" strokeWidth="2.4" />
        <rect x="28" y="18" width="8" height="37" fill="url(#gift-ribbon)" stroke="#92400E" strokeWidth="1.6" />
        <path d="M32 18 C22 7 14 14 23 19 Z" fill="url(#gift-ribbon)" stroke="#92400E" strokeWidth="2" />
        <path d="M32 18 C42 7 50 14 41 19 Z" fill="url(#gift-ribbon)" stroke="#92400E" strokeWidth="2" />
        <circle cx="32" cy="18" r="4" fill="#FDE047" stroke="#92400E" strokeWidth="1.8" />
        <path d="M16 32 L16 48" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  // Trompo mágico / Dado arcoíris (5 en línea)
  if (special === 'rainbow') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label="Trompo mágico arcoíris">
        <defs>
          <radialGradient id="rb-gloss" cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.35" />
          </radialGradient>
        </defs>
        <ellipse cx="32" cy="56" rx="16" ry="4" fill="#1E1B4B" opacity="0.28" />
        {/* Punta y mango del trompo */}
        <path d="M27 44 L32 56 L37 44 Z" fill="#FDE047" stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
        <rect x="28.5" y="7" width="7" height="12" rx="3.5" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
        {/* Disco multicolor */}
        <circle cx="32" cy="31" r="21" fill="#312E81" stroke="#FFFFFF" strokeWidth="2.8" />
        <path d="M32 31 L32 10 A21 21 0 0 1 50.2 20.5 Z" fill="#EF4444" />
        <path d="M32 31 L50.2 20.5 A21 21 0 0 1 50.2 41.5 Z" fill="#FACC15" />
        <path d="M32 31 L50.2 41.5 A21 21 0 0 1 32 52 Z" fill="#10B981" />
        <path d="M32 31 L32 52 A21 21 0 0 1 13.8 41.5 Z" fill="#3B82F6" />
        <path d="M32 31 L13.8 41.5 A21 21 0 0 1 13.8 20.5 Z" fill="#8B5CF6" />
        <path d="M32 31 L13.8 20.5 A21 21 0 0 1 32 10 Z" fill="#EC4899" />
        <circle cx="32" cy="31" r="21" fill="url(#rb-gloss)" stroke="#312E81" strokeWidth="2" />
        {/* Estrella central */}
        <polygon
          points="32,21 35,27.5 42,28.3 36.8,33 38.2,40 32,36.5 25.8,40 27.2,33 22,28.3 29,27.5"
          fill="#FFFFFF"
          stroke="#4C1D95"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={className} aria-label={kind}>
      <defs>
        <linearGradient id="g-block" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F87171" />
          <stop offset="55%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <radialGradient id="g-ball" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#CA8A04" />
        </radialGradient>
        <linearGradient id="g-duck" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="55%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
        <radialGradient id="g-marble" cx="34%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#BFDBFE" />
          <stop offset="38%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </radialGradient>
        <linearGradient id="g-bear" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D99B66" />
          <stop offset="60%" stopColor="#B46934" />
          <stop offset="100%" stopColor="#7A421B" />
        </linearGradient>
        <linearGradient id="g-rocket" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="45%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
      </defs>

      {/* Sombra de contacto */}
      <ellipse cx="32" cy="56" rx="19" ry="4" fill="#3B2518" opacity="0.22" />

      {kind === 'block' && (
        <g>
          {/* Bloque de madera rojo */}
          <rect
            x="10"
            y="10"
            width="44"
            height="44"
            rx="10"
            fill="url(#g-block)"
            stroke={colorblindMode ? '#1F2937' : '#7F1D1D'}
            strokeWidth={colorblindMode ? '3.4' : '2.4'}
          />
          {/* Bisel interior */}
          <rect
            x="15"
            y="15"
            width="34"
            height="34"
            rx="6"
            fill="#EF4444"
            stroke="#FCA5A5"
            strokeWidth="1.6"
            strokeOpacity="0.65"
          />
          {/* Vetas sutiles de madera */}
          <path d="M18 22 Q28 20 39 22" stroke="#991B1B" strokeOpacity="0.28" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M20 43 Q32 45 45 42" stroke="#991B1B" strokeOpacity="0.28" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          {/* Cara / relieve central */}
          <rect x="23" y="23" width="18" height="18" rx="4" fill="#FEE2E2" opacity="0.92" />
          <rect x="27" y="27" width="10" height="10" rx="2" fill="#DC2626" opacity="0.35" />
          {/* Brillo superior */}
          <path d="M16 14 H36" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {kind === 'ball' && (
        <g>
          {/* Pelota de playa amarilla */}
          <circle
            cx="32"
            cy="31"
            r="22"
            fill="url(#g-ball)"
            stroke={colorblindMode ? '#1F2937' : '#92400E'}
            strokeWidth={colorblindMode ? '3.4' : '2.4'}
          />
          {/* Paneles curvos de playa */}
          <path d="M32 9 A22 22 0 0 1 53 26 Q42 29 32 31 Q22 29 11 26 A22 22 0 0 1 32 9 Z" fill="#FEFCE8" opacity="0.88" />
          <path d="M32 53 A22 22 0 0 1 13 42 Q23 36 32 31 Q41 36 51 42 A22 22 0 0 1 32 53 Z" fill="#FDE047" stroke="#EAB308" strokeWidth="1" />
          <path d="M32 9 Q23 20 32 31 Q41 20 32 9 Z" fill="#F59E0B" opacity="0.82" />
          <path d="M11 26 Q18 33 32 31 Q23 42 13 42 Z" fill="#FACC15" />
          <path d="M53 26 Q46 33 32 31 Q41 42 51 42 Z" fill="#F59E0B" opacity="0.72" />
          {/* Contorno exterior nítido */}
          <circle cx="32" cy="31" r="22" fill="none" stroke={colorblindMode ? '#1F2937' : '#92400E'} strokeWidth={colorblindMode ? '3.4' : '2.4'} />
          {/* Botón central */}
          <circle cx="32" cy="31" r="5" fill="#FFFFFF" stroke="#B45309" strokeWidth="2" />
          {/* Brillo plástico */}
          <ellipse cx="22" cy="19" rx="6" ry="3.2" transform="rotate(-30 22 19)" fill="#FFFFFF" opacity="0.78" />
        </g>
      )}

      {kind === 'duck' && (
        <g>
          {/* Pato de hule naranja */}
          <path
            d="M15 39 C13 30 20 27 25 27 C23 19 27 11 36 12 C43 13 47 19 46 26 C51 28 54 34 52 41 C50 49 41 53 31 53 C20 53 16 47 15 39 Z"
            fill="url(#g-duck)"
            stroke={colorblindMode ? '#1F2937' : '#7C2D12'}
            strokeWidth={colorblindMode ? '3.4' : '2.4'}
            strokeLinejoin="round"
          />
          {/* Cola levantada */}
          <path d="M15 37 L10 31 L20 33 Z" fill="#FB923C" stroke="#7C2D12" strokeWidth="2" strokeLinejoin="round" />
          {/* Ala */}
          <path d="M23 38 C28 33 37 34 40 40 C37 45 27 46 23 42 Z" fill="#FDBA74" stroke="#9A3412" strokeWidth="1.8" />
          {/* Pico amarillo brillante */}
          <path d="M44 21 C50 20 55 23 54 27 C52 30 47 30 43 27 Z" fill="#FACC15" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
          {/* Ojo simpático */}
          <circle cx="38" cy="20" r="3.4" fill="#1F2937" />
          <circle cx="39" cy="19" r="1.2" fill="#FFFFFF" />
          {/* Mejilla cálida */}
          <ellipse cx="34" cy="25" rx="3" ry="1.8" fill="#EF4444" opacity="0.38" />
          {/* Brillo hule */}
          <path d="M29 16 C31 14 34 14 36 14.5" stroke="#FFFFFF" strokeOpacity="0.78" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </g>
      )}

      {kind === 'marble' && (
        <g>
          {/* Canica / Gema azul */}
          <polygon
            points="32,8 51,21 51,42 32,54 13,42 13,21"
            fill="url(#g-marble)"
            stroke={colorblindMode ? '#1F2937' : '#1E3A8A'}
            strokeWidth={colorblindMode ? '3.4' : '2.4'}
            strokeLinejoin="round"
          />
          {/* Facetas de cristal */}
          <polygon points="32,14 45,23 32,32 19,23" fill="#93C5FD" opacity="0.58" />
          <polygon points="32,32 45,23 45,39 32,48" fill="#1D4ED8" opacity="0.55" />
          <polygon points="32,32 19,23 19,39 32,48" fill="#60A5FA" opacity="0.4" />
          {/* Espiral interior tipo canica */}
          <path d="M23 36 C27 25 38 22 42 31 C40 40 28 43 24 38" stroke="#E0F2FE" strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.82" />
          {/* Brillo de vidrio */}
          <ellipse cx="24" cy="20" rx="5" ry="2.8" transform="rotate(-35 24 20)" fill="#FFFFFF" opacity="0.88" />
          <circle cx="29" cy="15" r="1.8" fill="#FFFFFF" opacity="0.8" />
        </g>
      )}

      {kind === 'bear' && (
        <g>
          {/* Orejas del osito */}
          <circle cx="17" cy="19" r="9" fill="url(#g-bear)" stroke={colorblindMode ? '#1F2937' : '#4A250E'} strokeWidth={colorblindMode ? '3.2' : '2.4'} />
          <circle cx="47" cy="19" r="9" fill="url(#g-bear)" stroke={colorblindMode ? '#1F2937' : '#4A250E'} strokeWidth={colorblindMode ? '3.2' : '2.4'} />
          <circle cx="17" cy="19" r="4.6" fill="#F2D0A9" />
          <circle cx="47" cy="19" r="4.6" fill="#F2D0A9" />
          {/* Cabeza */}
          <ellipse
            cx="32"
            cy="35"
            rx="21"
            ry="19"
            fill="url(#g-bear)"
            stroke={colorblindMode ? '#1F2937' : '#4A250E'}
            strokeWidth={colorblindMode ? '3.4' : '2.4'}
          />
          {/* Costura sutil de felpa */}
          <path d="M32 17 L32 23" stroke="#5C3114" strokeWidth="1.5" strokeDasharray="2 2" opacity="0.55" />
          {/* Hocico suave */}
          <ellipse cx="32" cy="40" rx="10" ry="7.8" fill="#FDE6C4" stroke="#9A5B2F" strokeWidth="1.4" />
          {/* Ojos botón */}
          <circle cx="23.5" cy="31" r="3" fill="#2A160B" />
          <circle cx="40.5" cy="31" r="3" fill="#2A160B" />
          <circle cx="24.5" cy="30" r="1.1" fill="#FFFFFF" />
          <circle cx="41.5" cy="30" r="1.1" fill="#FFFFFF" />
          {/* Nariz y sonrisa */}
          <ellipse cx="32" cy="37" rx="3.8" ry="2.6" fill="#3B1F11" />
          <path d="M27.5 42.5 Q32 46 36.5 42.5" stroke="#3B1F11" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Rubor tierno */}
          <ellipse cx="19" cy="37.5" rx="3.5" ry="2" fill="#E11D48" opacity="0.22" />
          <ellipse cx="45" cy="37.5" rx="3.5" ry="2" fill="#E11D48" opacity="0.22" />
        </g>
      )}

      {kind === 'rocket' && (
        <g>
          {/* Cohete / estrella de plástico morado con aletas verde menta */}
          <path d="M20 38 L10 47 L22 48 Z" fill="#10B981" stroke={colorblindMode ? '#1F2937' : '#065F46'} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M44 38 L54 47 L42 48 Z" fill="#10B981" stroke={colorblindMode ? '#1F2937' : '#065F46'} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Llama pequeña */}
          <path d="M27 49 L32 58 L37 49 Z" fill="#FACC15" stroke="#D97706" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Cuerpo del cohete */}
          <path
            d="M32 7 C43 16 47 32 43 49 L21 49 C17 32 21 16 32 7 Z"
            fill="url(#g-rocket)"
            stroke={colorblindMode ? '#1F2937' : '#3B0764'}
            strokeWidth={colorblindMode ? '3.4' : '2.4'}
            strokeLinejoin="round"
          />
          {/* Punta */}
          <path d="M32 7 C37 12 40 18 41 21 L23 21 C24 18 27 12 32 7 Z" fill="#34D399" stroke="#065F46" strokeWidth="2" />
          {/* Ventana / escotilla */}
          <circle cx="32" cy="32" r="7.5" fill="#E0F2FE" stroke="#1E1B4B" strokeWidth="2.2" />
          <circle cx="29.5" cy="29.5" r="2.2" fill="#FFFFFF" opacity="0.9" />
          {/* Brillo lateral */}
          <path d="M25 25 C24 31 24 37 25 43" stroke="#DDD6FE" strokeOpacity="0.6" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* === OVERLAYS DE PIEZAS ESPECIALES === */}
      {special === 'rocket_h' && (
        <g>
          <rect x="4" y="25" width="56" height="14" rx="7" fill="#FFFFFF" fillOpacity="0.88" stroke="#9A3412" strokeWidth="2" />
          <polygon points="4,32 15,24 15,40" fill="#F59E0B" stroke="#9A3412" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="60,32 49,24 49,40" fill="#F59E0B" stroke="#9A3412" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="17" y1="32" x2="47" y2="32" stroke="#EA580C" strokeWidth="3.5" strokeDasharray="5 4" strokeLinecap="round" />
        </g>
      )}

      {special === 'rocket_v' && (
        <g>
          <rect x="25" y="4" width="14" height="56" rx="7" fill="#FFFFFF" fillOpacity="0.88" stroke="#9A3412" strokeWidth="2" />
          <polygon points="32,4 24,15 40,15" fill="#F59E0B" stroke="#9A3412" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="32,60 24,49 40,49" fill="#F59E0B" stroke="#9A3412" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="32" y1="17" x2="32" y2="47" stroke="#EA580C" strokeWidth="3.5" strokeDasharray="5 4" strokeLinecap="round" />
        </g>
      )}

      {special === 'bomb' && (
        <g>
          {/* Aro luminoso de caja sorpresa / bomba de confeti */}
          <rect
            x="5"
            y="5"
            width="54"
            height="54"
            rx="14"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="3.8"
            strokeDasharray="7 5"
          />
          <circle cx="51" cy="13" r="9" fill="#1F2937" stroke="#FDE047" strokeWidth="2" />
          <path d="M51 4 L52.6 8.5 L57 10 L52.6 11.5 L51 16 L49.4 11.5 L45 10 L49.4 8.5 Z" fill="#FDE047" />
        </g>
      )}

      {/* === SELLOS GEOMÉTRICOS MODO DALTÓNICO / ALTO CONTRASTE === */}
      {colorblindMode && special === 'none' && (
        <g transform="translate(46, 46)">
          <circle cx="0" cy="0" r="10.5" fill="#FFFFFF" stroke="#111827" strokeWidth="2.2" />
          {kind === 'block' && <rect x="-4.5" y="-4.5" width="9" height="9" fill="#111827" />}
          {kind === 'ball' && <circle cx="0" cy="0" r="4.5" fill="#111827" />}
          {kind === 'duck' && <polygon points="0,-5 5,4 -5,4" fill="#111827" />}
          {kind === 'marble' && <polygon points="0,-5.5 5.5,0 0,5.5 -5.5,0" fill="#111827" />}
          {kind === 'bear' && <path d="M-4.5,-1 H4.5 M0,-4.5 V4.5" stroke="#111827" strokeWidth="2.8" strokeLinecap="round" />}
          {kind === 'rocket' && (
            <polygon
              points="0,-5.5 1.6,-1.8 5.5,-1.5 2.5,1 3.5,5 0,2.8 -3.5,5 -2.5,1 -5.5,-1.5 -1.6,-1.8"
              fill="#111827"
            />
          )}
        </g>
      )}
    </svg>
  );
}

/**
 * Iconos vectoriales para los juguetes coleccionables de la Vitrina.
 */
export function CollectibleToySvg({
  toyType,
  unlocked,
  className = 'w-20 h-20',
}: {
  toyType: string;
  unlocked: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={`${className} ${unlocked ? '' : 'grayscale opacity-40 brightness-75'}`}
      aria-label={toyType}
    >
      <ellipse cx="40" cy="69" rx="25" ry="5" fill="#3B2518" opacity="0.22" />
      {toyType === 'train' && (
        <g>
          <rect x="14" y="34" width="38" height="22" rx="4" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <rect x="38" y="20" width="22" height="36" rx="4" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" />
          <rect x="43" y="25" width="12" height="10" rx="2" fill="#BFDBFE" />
          <rect x="18" y="22" width="10" height="14" rx="2" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
          <circle cx="24" cy="58" r="8" fill="#4B2E1E" stroke="#FDE68A" strokeWidth="2.5" />
          <circle cx="48" cy="58" r="9.5" fill="#4B2E1E" stroke="#FDE68A" strokeWidth="2.5" />
          <path d="M10 56 H16" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {toyType === 'golden_duck' && (
        <g>
          <path d="M18 46 C15 35 24 31 30 31 C27 21 33 13 44 15 C53 16 57 24 55 31 C62 34 65 42 62 50 C59 59 49 64 36 64 C24 64 19 56 18 46 Z" fill="#FACC15" stroke="#92400E" strokeWidth="2.5" />
          <polygon points="34,15 37,7 41,13 45,7 48,15" fill="#FDE047" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
          <path d="M52 27 C59 26 65 29 63 34 C60 37 54 36 51 33 Z" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
          <circle cx="45" cy="24" r="3.8" fill="#1F2937" />
          <circle cx="46.2" cy="22.8" r="1.4" fill="#FFFFFF" />
        </g>
      )}
      {toyType === 'spinning_top' && (
        <g>
          <path d="M33 52 L40 69 L47 52 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <rect x="35" y="10" width="10" height="14" rx="4" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
          <ellipse cx="40" cy="36" rx="26" ry="15" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.5" />
          <path d="M16 32 Q40 44 64 32" stroke="#FACC15" strokeWidth="5" fill="none" />
          <path d="M21 41 Q40 52 59 41" stroke="#10B981" strokeWidth="5" fill="none" />
        </g>
      )}
      {toyType === 'rocket_gold' && (
        <g>
          <path d="M25 46 L14 58 L28 58 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" />
          <path d="M55 46 L66 58 L52 58 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" />
          <path d="M40 9 C54 20 58 38 52 58 L28 58 C22 38 26 20 40 9 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="40" cy="36" r="10" fill="#E0F2FE" stroke="#1E3A8A" strokeWidth="2.5" />
          <path d="M33 60 L40 70 L47 60 Z" fill="#F97316" />
        </g>
      )}
      {toyType === 'trophy_bear' && (
        <g>
          <circle cx="24" cy="24" r="10" fill="#B46934" stroke="#4A250E" strokeWidth="2.5" />
          <circle cx="56" cy="24" r="10" fill="#B46934" stroke="#4A250E" strokeWidth="2.5" />
          <ellipse cx="40" cy="40" rx="22" ry="20" fill="#D99B66" stroke="#4A250E" strokeWidth="2.5" />
          <ellipse cx="40" cy="46" rx="10" ry="8" fill="#FDE6C4" />
          <circle cx="31" cy="36" r="3.4" fill="#2A160B" />
          <circle cx="49" cy="36" r="3.4" fill="#2A160B" />
          <ellipse cx="40" cy="43" rx="4" ry="2.8" fill="#3B1F11" />
          <polygon points="30,22 34,11 40,18 46,11 50,22" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
        </g>
      )}
      {toyType === 'tin_robot' && (
        <g>
          <line x1="40" y1="8" x2="40" y2="18" stroke="#475569" strokeWidth="3" />
          <circle cx="40" cy="8" r="4" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" />
          <rect x="24" y="18" width="32" height="22" rx="5" fill="#FACC15" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="33" cy="28" r="4" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="1.5" />
          <circle cx="47" cy="28" r="4" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="1.5" />
          <rect x="20" y="42" width="40" height="24" rx="5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          <rect x="29" y="48" width="22" height="12" rx="2" fill="#FEF9C3" stroke="#92400E" strokeWidth="1.5" />
          <circle cx="66" cy="52" r="5" fill="none" stroke="#475569" strokeWidth="3" />
        </g>
      )}
      {toyType === 'plush_bunny' && (
        <g>
          <ellipse cx="29" cy="22" rx="7" ry="16" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2.5" />
          <ellipse cx="51" cy="22" rx="7" ry="16" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2.5" />
          <ellipse cx="40" cy="46" rx="22" ry="19" fill="#FCE7F3" stroke="#9D174D" strokeWidth="2.5" />
          <circle cx="32" cy="43" r="3" fill="#1F2937" />
          <circle cx="48" cy="43" r="3" fill="#1F2937" />
          <polygon points="36,48 44,48 40,53" fill="#F43F5E" />
          <path d="M35 55 Q40 59 45 55" stroke="#9D174D" strokeWidth="2" fill="none" />
        </g>
      )}
      {toyType === 'wood_castle' && (
        <g>
          <rect x="16" y="34" width="48" height="32" rx="3" fill="#D99B66" stroke="#5C3114" strokeWidth="2.5" />
          <rect x="14" y="24" width="14" height="42" rx="2" fill="#C68642" stroke="#5C3114" strokeWidth="2.5" />
          <rect x="52" y="24" width="14" height="42" rx="2" fill="#C68642" stroke="#5C3114" strokeWidth="2.5" />
          <polygon points="12,24 21,10 30,24" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
          <polygon points="50,24 59,10 68,24" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
          <path d="M33 66 V50 A7 7 0 0 1 47 50 V66 Z" fill="#4B2E1E" />
          <rect x="36" y="28" width="8" height="8" rx="1" fill="#FDE68A" stroke="#78350F" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}
