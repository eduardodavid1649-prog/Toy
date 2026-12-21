import { Award, Map, Play, RotateCw, Settings, ShoppingBag, Volume2, VolumeX } from 'lucide-react';
import { ToyPieceSvg } from './ToyPieceSvg';

interface CoverScreenProps {
  totalStars: number;
  maxStars: number;
  lives: number;
  maxLives: number;
  muted: boolean;
  savedLevelLabel: string | null;
  onPlay: () => void;
  onContinueSaved: () => void;
  onOpenMap: () => void;
  onOpenShelf: () => void;
  onOpenShop: () => void;
  onOpenSettings: () => void;
  onToggleMute: () => void;
}

export function CoverScreen({
  totalStars,
  maxStars,
  lives,
  maxLives,
  muted,
  savedLevelLabel,
  onPlay,
  onContinueSaved,
  onOpenMap,
  onOpenShelf,
  onOpenShop,
  onOpenSettings,
  onToggleMute,
}: CoverScreenProps) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F6E9D7] flex flex-col justify-between">
      {/* Ilustración de portada 2D (escritorio 16:9 / móvil 9:16) */}
      <picture className="pointer-events-none fixed inset-0 w-full h-full">
        <source
          media="(max-width: 767px)"
          srcSet="./src/assets/images/toy_crush_cover_mobile_1797811780449.jpg"
        />
        <img
          src="./src/assets/images/toy_crush_cover_1797811777799.jpg"
          alt="Cuarto de juegos soleado con bloques, peluches y canicas"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
      </picture>

      {/* Velo cálido para garantizar contraste AA en texto y controles */}
      <div
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#3B2518]/45 via-[#3B2518]/20 to-[#3B2518]/65"
        aria-hidden="true"
      />

      {/* Barra superior compacta */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 pt-4 pb-2">
        <div className="flex items-center gap-3 text-sm font-bold text-[#FFF7EC] drop-shadow">
          <span className="tabular-nums">{lives}/{maxLives} vidas</span>
          <span aria-hidden="true" className="opacity-70">·</span>
          <span className="tabular-nums">{totalStars}/{maxStars} estrellas</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="h-11 w-11 rounded-full bg-[#FFF7EC]/90 text-[#4B2E1E] shadow-md hover:bg-white transition-transform active:scale-95 flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Ajustes"
            className="h-11 w-11 rounded-full bg-[#FFF7EC]/90 text-[#4B2E1E] shadow-md hover:bg-white transition-transform active:scale-95 flex items-center justify-center cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Centro hero con emblema Toy Crush y botón directo Jugar */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-8 text-center">
        {/* Juguetes flotantes decorativos en SVG nítido */}
        <div className="flex items-center justify-center gap-3 sm:gap-5 mb-2 animate-toy-float">
          <div className="w-12 h-12 sm:w-16 sm:h-16 drop-shadow-lg -rotate-12">
            <ToyPieceSvg kind="block" />
          </div>
          <div className="w-14 h-14 sm:w-20 sm:h-20 drop-shadow-lg -translate-y-2">
            <ToyPieceSvg kind="duck" />
          </div>
          <div className="w-12 h-12 sm:w-16 sm:h-16 drop-shadow-lg rotate-12">
            <ToyPieceSvg kind="rocket" />
          </div>
        </div>

        <h1
          className="font-display font-bold tracking-tight text-[#FFF7EC] leading-none mb-3"
          style={{
            fontSize: 'clamp(3.2rem, 9vw, 6.2rem)',
            textShadow: '0 6px 0 #7C2D12, 0 12px 28px rgba(59,37,24,0.55)',
          }}
        >
          Toy Crush
        </h1>

        <p className="max-w-md text-base sm:text-lg font-bold text-[#FEF3C7] drop-shadow mb-8">
          Combina juguetes, crea cascadas de confeti y llena tu vitrina de colección.
        </p>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onPlay}
            className="toy-cta-primary text-white font-display font-bold text-2xl sm:text-3xl px-12 py-4 rounded-full flex items-center gap-3 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-7 h-7 fill-current" />
            Jugar
          </button>

          {savedLevelLabel && (
            <button
              type="button"
              onClick={onContinueSaved}
              className="bg-[#FFF7EC]/95 hover:bg-white text-[#4B2E1E] font-bold text-sm sm:text-base px-6 py-2.5 rounded-full shadow-lg flex items-center gap-2 cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
            >
              <RotateCw className="w-4 h-4 text-[#0284C7]" />
              Continuar partida guardada ({savedLevelLabel})
            </button>
          )}
        </div>
      </main>

      {/* Navegación inferior limpia */}
      <footer className="relative z-10 px-4 pb-6 pt-2 flex justify-center">
        <nav
          aria-label="Menú principal"
          className="flex items-center gap-2 sm:gap-3 bg-[#FFF7EC]/92 backdrop-blur-sm px-3 py-2 rounded-2xl shadow-lg"
        >
          <button
            type="button"
            onClick={onOpenMap}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm sm:text-base text-[#4B2E1E] hover:bg-[#FDE68A]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Map className="w-5 h-5 text-[#EA580C]" />
            Niveles
          </button>
          <button
            type="button"
            onClick={onOpenShelf}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm sm:text-base text-[#4B2E1E] hover:bg-[#FDE68A]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Award className="w-5 h-5 text-[#D97706]" />
            Vitrina
          </button>
          <button
            type="button"
            onClick={onOpenShop}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm sm:text-base text-[#4B2E1E] hover:bg-[#FDE68A]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-5 h-5 text-[#059669]" />
            Tienda
          </button>
        </nav>
      </footer>
    </div>
  );
}
