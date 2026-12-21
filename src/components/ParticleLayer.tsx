import { useEffect, useRef } from 'react';
import { ParticleEvent } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  shape: 'circle' | 'rect' | 'star';
  rotation: number;
  vRot: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface Beam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
  width: number;
}

interface ParticleLayerProps {
  events: ParticleEvent[];
  eventVersion: number;
  gridSize: number;
}

/**
 * Capa Canvas 2D ligera para partículas al explotar juguetes, confeti,
 * estelas de cohetes, haces arcoíris y multiplicadores de combo flotantes.
 */
export function ParticleLayer({ events, eventVersion, gridSize }: ParticleLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const textsRef = useRef<FloatingText[]>([]);
  const beamsRef = useRef<Beam[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cellW = rect.width / gridSize;
    const cellH = rect.height / gridSize;

    events.forEach((ev) => {
      const cx = (ev.col + 0.5) * cellW;
      const cy = (ev.row + 0.5) * cellH;

      if (ev.type === 'burst') {
        const count = 9;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
          const speed = 70 + Math.random() * 140;
          particlesRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 40,
            size: 4 + Math.random() * 4.5,
            color: ev.color || '#F59E0B',
            alpha: 1,
            life: 0,
            maxLife: 0.42 + Math.random() * 0.25,
            gravity: 340,
            shape: i % 3 === 0 ? 'star' : i % 2 === 0 ? 'rect' : 'circle',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 10,
          });
        }
      } else if (ev.type === 'confetti') {
        const colors = ['#EF4444', '#FACC15', '#3B82F6', '#10B981', '#EC4899', '#8B5CF6'];
        for (let i = 0; i < 24; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 90 + Math.random() * 210;
          particlesRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 80,
            size: 5 + Math.random() * 5,
            color: colors[i % colors.length],
            alpha: 1,
            life: 0,
            maxLife: 0.65 + Math.random() * 0.35,
            gravity: 360,
            shape: i % 2 === 0 ? 'rect' : 'star',
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 14,
          });
        }
      } else if (ev.type === 'beam_h') {
        beamsRef.current.push({
          x1: 0,
          y1: cy,
          x2: rect.width,
          y2: cy,
          color: '#FBBF24',
          life: 0,
          maxLife: 0.32,
          width: cellH * 0.55,
        });
      } else if (ev.type === 'beam_v') {
        beamsRef.current.push({
          x1: cx,
          y1: 0,
          x2: cx,
          y2: rect.height,
          color: '#FBBF24',
          life: 0,
          maxLife: 0.32,
          width: cellW * 0.55,
        });
      } else if (ev.type === 'rainbow' && ev.targetRow !== undefined && ev.targetCol !== undefined) {
        const tx = (ev.targetCol + 0.5) * cellW;
        const ty = (ev.targetRow + 0.5) * cellH;
        beamsRef.current.push({
          x1: cx,
          y1: cy,
          x2: tx,
          y2: ty,
          color: ev.color || '#EC4899',
          life: 0,
          maxLife: 0.35,
          width: 7,
        });
      } else if (ev.type === 'text' && ev.text) {
        textsRef.current.push({
          x: Math.max(46, Math.min(rect.width - 46, cx)),
          y: cy,
          text: ev.text,
          color: ev.color || '#FFFFFF',
          life: 0,
          maxLife: 0.78,
        });
      }
    });

    if (rafRef.current !== null) return;

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const c = canvasRef.current;
      if (!c) {
        rafRef.current = null;
        return;
      }
      const r = c.getBoundingClientRect();
      const context = c.getContext('2d');
      if (!context) {
        rafRef.current = null;
        return;
      }
      context.clearRect(0, 0, r.width, r.height);

      // Beams
      beamsRef.current = beamsRef.current.filter((b) => {
        b.life += dt;
        if (b.life >= b.maxLife) return false;
        const t = 1 - b.life / b.maxLife;
        context.save();
        context.globalAlpha = t * 0.85;
        context.strokeStyle = b.color;
        context.lineWidth = b.width * t;
        context.lineCap = 'round';
        context.beginPath();
        context.moveTo(b.x1, b.y1);
        context.lineTo(b.x2, b.y2);
        context.stroke();
        context.strokeStyle = '#FFFFFF';
        context.lineWidth = Math.max(2, b.width * t * 0.4);
        context.stroke();
        context.restore();
        return true;
      });

      // Particles
      particlesRef.current = particlesRef.current.filter((p) => {
        p.life += dt;
        if (p.life >= p.maxLife) return false;
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;
        const t = 1 - p.life / p.maxLife;
        context.save();
        context.globalAlpha = t;
        context.translate(p.x, p.y);
        context.rotate(p.rotation);
        context.fillStyle = p.color;
        if (p.shape === 'circle') {
          context.beginPath();
          context.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          context.fill();
        } else if (p.shape === 'rect') {
          context.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        } else {
          context.beginPath();
          for (let k = 0; k < 5; k++) {
            const a = (k * Math.PI * 2) / 5 - Math.PI / 2;
            const b = a + Math.PI / 5;
            const rOuter = p.size * 0.72;
            const rInner = p.size * 0.34;
            if (k === 0) context.moveTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
            else context.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
            context.lineTo(Math.cos(b) * rInner, Math.sin(b) * rInner);
          }
          context.closePath();
          context.fill();
        }
        context.restore();
        return true;
      });

      // Floating combo/score texts
      textsRef.current = textsRef.current.filter((ft) => {
        ft.life += dt;
        if (ft.life >= ft.maxLife) return false;
        const progress = ft.life / ft.maxLife;
        const alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3;
        const yOffset = progress * 38;
        context.save();
        context.globalAlpha = alpha;
        context.font = '700 22px Fredoka, sans-serif';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.lineWidth = 5;
        context.strokeStyle = '#3B2518';
        context.strokeText(ft.text, ft.x, ft.y - yOffset);
        context.fillStyle = ft.color;
        context.fillText(ft.text, ft.x, ft.y - yOffset);
        context.restore();
        return true;
      });

      if (
        particlesRef.current.length > 0 ||
        textsRef.current.length > 0 ||
        beamsRef.current.length > 0
      ) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    if (
      particlesRef.current.length > 0 ||
      textsRef.current.length > 0 ||
      beamsRef.current.length > 0
    ) {
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      // Keep running only if unmount happens
    };
  }, [events, eventVersion, gridSize]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full z-30"
      aria-hidden="true"
    />
  );
}
