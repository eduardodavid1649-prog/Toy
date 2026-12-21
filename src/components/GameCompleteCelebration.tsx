import { useEffect, useRef } from 'react';
import { Award, Home, Map, Star, Trophy } from 'lucide-react';
import { ToyKind } from '../types';
import { ToyPieceSvg } from './ToyPieceSvg';
import { soundManager } from '../lib/sound';

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  exploded: boolean;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
  gravity: number;
}

interface GameCompleteCelebrationProps {
  completedCount: number;
  totalLevels: number;
  totalStars: number;
  bestCombinedScore: number;
  colorblindMode: boolean;
  onGoHome: () => void;
  onOpenShelf: () => void;
  onOpenMap: () => void;
}

const CELEBRATION_TOYS: ToyKind[] = ['block', 'ball', 'duck', 'marble', 'bear', 'rocket'];
const FIREWORK_COLORS = [
  '#FACC15',
  '#FB7185',
  '#38BDF8',
  '#34D399',
  '#A78BFA',
  '#FB923C',
  '#FFFFFF',
];

/**
 * Gran pantalla de celebración al completar los 25 niveles de Toy Crush:
 * fuegos artificiales continuos en Canvas 2D + los 6 personajes bailando
 * junto al trompo arcoíris, trofeo dorado y resumen de logros.
 */
export function GameCompleteCelebration({
  completedCount,
  totalLevels,
  totalStars,
  bestCombinedScore,
  colorblindMode,
  onGoHome,
  onOpenShelf,
  onOpenMap,
}: GameCompleteCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    soundManager.playVictory();
    const fanfareTimer = window.setTimeout(() => {
      soundManager.playSpecial('rainbow');
    }, 450);

    const canvas = canvasRef.current;
    if (!canvas) return () => window.clearTimeout(fanfareTimer);

    const ctx = canvas.getContext('2d');
    if (!ctx) return () => window.clearTimeout(fanfareTimer);

    let width = window.innerWidth;
    let height = window.innerHeight;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets: FireworkRocket[] = [];
    const sparks: FireworkSpark[] = [];

    const spawnRocket = () => {
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      rockets.push({
        x: width * (0.14 + Math.random() * 0.72),
        y: height + 10,
        vx: (Math.random() - 0.5) * 90,
        vy: -(height * 0.68 + Math.random() * 200),
        targetY: height * (0.14 + Math.random() * 0.32),
        color,
        exploded: false,
      });
    };

    const explode = (x: number, y: number, baseColor: string) => {
      const secondColor =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const count = 42;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 75 + Math.random() * 195;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 3 === 0 ? secondColor : baseColor,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.65,
          size: 2.5 + Math.random() * 3.2,
          gravity: 165,
        });
      }
      soundManager.playPop(3 + Math.floor(Math.random() * 3));
    };

    // Lanzar 3 fuegos artificiales de apertura inmediata
    spawnRocket();
    const opener1 = window.setTimeout(spawnRocket, 240);
    const opener2 = window.setTimeout(spawnRocket, 520);

    let launchCooldown = 0.65;
    let lastTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      launchCooldown -= dt;
      if (launchCooldown <= 0) {
        spawnRocket();
        if (Math.random() > 0.55) spawnRocket();
        launchCooldown = 0.55 + Math.random() * 0.65;
      }

      // Actualizar cohetes
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 120 * dt;

        ctx.save();
        ctx.fillStyle = '#FFF7EC';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= -30) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Actualizar chispas
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.vx *= 0.985;
        s.vy = s.vy * 0.985 + s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const alpha = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * alpha + 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.clearTimeout(fanfareTimer);
      window.clearTimeout(opener1);
      window.clearTimeout(opener2);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-[#1E1438] via-[#3A1F52] to-[#5B2938] text-[#FFF7EC] flex flex-col items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Felicidades, completaste Toy Crush"
    >
      {/* Fuegos artificiales en Canvas 2D */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 w-full h-full"
        aria-hidden="true"
      />

      {/* Contenido central sobre los fuegos artificiales */}
      <div className="relative z-10 w-full max-w-2xl text-center flex flex-col items-center py-6">
        {/* Corona / Trofeo */}
        <div className="animate-toy-float mb-3 flex items-center justify-center">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-b from-[#FEF08A] to-[#F59E0B] border-4 border-[#FFF7EC] shadow-[0_0_40px_rgba(250,204,21,0.55)] flex items-center justify-center">
            <Trophy className="w-11 h-11 sm:w-12 sm:h-12 text-[#78350F]" />
          </div>
        </div>

        <h2
          className="font-display font-bold text-4xl sm:text-5xl text-[#FEF08A] leading-tight mb-2"
          style={{ textShadow: '0 5px 0 #7C2D12, 0 10px 24px rgba(0,0,0,0.45)' }}
        >
          ¡Felicidades, campeón!
        </h2>
        <p className="max-w-lg text-base sm:text-lg font-bold text-[#FFF7EC]/95 mb-5">
          Completaste los {totalLevels} niveles de <strong>Toy Crush</strong>. ¡Todos tus juguetes
          celebran contigo!
        </p>

        {/* Resumen de logros */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-md mb-6 bg-[#1B102E]/65 backdrop-blur-sm border border-[#FDE047]/35 rounded-2xl p-3.5">
          <div>
            <div className="font-display font-bold text-2xl text-[#FEF08A] tabular-nums">
              {completedCount}/{totalLevels}
            </div>
            <div className="text-[11px] font-bold text-[#FDE68A]/85">Niveles</div>
          </div>
          <div className="border-x border-[#FFF7EC]/15">
            <div className="font-display font-bold text-2xl text-[#FEF08A] tabular-nums flex items-center justify-center gap-1">
              <Star className="w-5 h-5 fill-[#FACC15] text-[#F59E0B]" />
              {totalStars}
            </div>
            <div className="text-[11px] font-bold text-[#FDE68A]/85">Estrellas</div>
          </div>
          <div>
            <div className="font-display font-bold text-xl sm:text-2xl text-[#FEF08A] tabular-nums">
              {bestCombinedScore.toLocaleString('es-ES')}
            </div>
            <div className="text-[11px] font-bold text-[#FDE68A]/85">Puntaje</div>
          </div>
        </div>

        {/* Escenario con los 6 personajes bailando + trompo arcoíris */}
        <div className="w-full max-w-xl mb-7">
          <div className="flex items-end justify-center gap-1.5 sm:gap-3 px-2">
            {CELEBRATION_TOYS.slice(0, 3).map((kind, idx) => (
              <div
                key={kind}
                className="w-14 h-14 sm:w-20 sm:h-20 animate-finale-dance drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]"
                style={{ animationDelay: `${idx * 120}ms` }}
              >
                <ToyPieceSvg kind={kind} colorblindMode={colorblindMode} />
              </div>
            ))}
            <div
              className="w-18 h-18 sm:w-24 sm:h-24 animate-finale-dance-hero drop-shadow-[0_14px_20px_rgba(250,204,21,0.5)] -translate-y-2"
            >
              <ToyPieceSvg kind="rocket" special="rainbow" colorblindMode={colorblindMode} />
            </div>
            {CELEBRATION_TOYS.slice(3).map((kind, idx) => (
              <div
                key={kind}
                className="w-14 h-14 sm:w-20 sm:h-20 animate-finale-dance drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]"
                style={{ animationDelay: `${(idx + 3) * 120}ms` }}
              >
                <ToyPieceSvg kind={kind} colorblindMode={colorblindMode} />
              </div>
            ))}
          </div>
          {/* Tarima de madera */}
          <div className="mx-auto mt-1 h-4 w-full max-w-lg rounded-full toy-wood-frame" />
        </div>

        {/* Acciones finales */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="toy-cta-primary text-white font-display font-bold text-lg px-7 py-3 rounded-2xl flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Home className="w-5 h-5" />
            Volver al inicio
          </button>
          <button
            type="button"
            onClick={onOpenShelf}
            className="toy-cta-blue text-white font-bold text-sm sm:text-base px-5 py-3 rounded-2xl flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Award className="w-5 h-5" />
            Ver vitrina
          </button>
          <button
            type="button"
            onClick={onOpenMap}
            className="bg-[#FFF7EC] text-[#4B2E1E] hover:bg-[#FDE68A] font-bold text-sm sm:text-base px-5 py-3 rounded-2xl flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
          >
            <Map className="w-5 h-5 text-[#EA580C]" />
            Ver mapa
          </button>
        </div>
      </div>
    </div>
  );
}
