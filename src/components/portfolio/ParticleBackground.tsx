import { useEffect, useRef } from 'react';

export const BACKGROUND_MOOD_LABELS = [
  'EXCHANGE ORBIT',
  'SKILLSWAP',
  'COMMUNITY',
  'GROW',
] as const;

interface ParticleBackgroundProps {
  phaseIndex: number;
}

interface BgParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
  phaseOffset: number;
  rot: number;
  rotSpeed: number;
  tone: 'yellow' | 'white' | 'amber' | 'emerald';
  role: 'morph' | 'shard';
  ambVx: number;
  ambVy: number;
}

const TONE_COLORS: Record<BgParticle['tone'], [number, number, number]> = {
  yellow: [250, 204, 21],
  white: [255, 255, 255],
  amber: [245, 158, 11],
  emerald: [52, 211, 153],
};

const TONES: BgParticle['tone'][] = ['yellow', 'white', 'amber', 'yellow', 'emerald'];

export function ParticleBackground({ phaseIndex }: ParticleBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(phaseIndex);

  useEffect(() => {
    phaseRef.current = phaseIndex;
  }, [phaseIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let timeTick = 0;
    const pointer = { x: -9999, y: -9999 };

    const MORPH_COUNT = 110;
    const SHARD_COUNT = 32;

    const particles: BgParticle[] = [
      ...Array.from({ length: MORPH_COUNT }, (_, idx) => ({
        x: width / 2 + (Math.random() - 0.5) * width * 0.6,
        y: height * 0.45 + (Math.random() - 0.5) * height * 0.4,
        vx: 0,
        vy: 0,
        tx: width / 2,
        ty: height * 0.45,
        size: 1.8 + Math.random() * 2.0,
        phaseOffset: Math.random() * Math.PI * 2,
        rot: 0,
        rotSpeed: 0,
        tone: TONES[idx % TONES.length],
        role: 'morph' as const,
        ambVx: 0,
        ambVy: 0,
      })),
      ...Array.from({ length: SHARD_COUNT }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        tx: 0,
        ty: 0,
        size: 4.0 + Math.random() * 5.0,
        phaseOffset: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.035,
        tone: TONES[(idx + 1) % TONES.length],
        role: 'shard' as const,
        ambVx: (Math.random() - 0.5) * 0.36,
        ambVy: -0.15 - Math.random() * 0.25,
      })),
    ];

    const sampleTextPoints = (label: string): { x: number; y: number }[] => {
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      if (!octx) return [];

      octx.clearRect(0, 0, width, height);
      const fontSize = Math.min(180, Math.max(58, Math.floor(width / (label.length > 5 ? 6.0 : 4.0))));
      octx.font = `800 ${fontSize}px "Barlow Condensed", sans-serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#ffffff';
      octx.fillText(label, width / 2, height * 0.48);

      const data = octx.getImageData(0, 0, width, height).data;
      const pts: { x: number; y: number }[] = [];
      const step = width < 640 ? 7 : 9;
      const yStart = Math.max(0, Math.floor(height * 0.18));
      const yEnd = Math.min(height, Math.ceil(height * 0.78));
      for (let y = yStart; y < yEnd; y += step) {
        for (let x = 0; x < width; x += step) {
          if (data[(y * width + x) * 4 + 3] > 128) {
            pts.push({ x, y });
          }
        }
      }
      return pts;
    };

    const sampleHeartPoints = (): { x: number; y: number }[] => {
      const pts: { x: number; y: number }[] = [];
      const cx = width / 2;
      const cy = height * 0.48;
      const scale = Math.min(12.5, width / 56);

      for (let i = 0; i < MORPH_COUNT; i++) {
        const t = (i / MORPH_COUNT) * Math.PI * 2;
        const ring = 0.52 + (i % 6) * 0.095;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        pts.push({
          x: cx + hx * scale * ring,
          y: cy + hy * scale * ring,
        });
      }
      return pts;
    };

    const sampleExchangeOrbitPoints = (): { x: number; y: number }[] => {
      const pts: { x: number; y: number }[] = [];
      const cx = width / 2;
      const cy = height * 0.48;
      const rx = Math.min(width * 0.28, 340);
      const ry = Math.min(height * 0.24, 190);
      const sep = Math.min(width * 0.14, 150);

      for (let i = 0; i < MORPH_COUNT; i++) {
        const isLeftRing = i % 2 === 0;
        const angle = (i / MORPH_COUNT) * Math.PI * 2 * 2;
        const band = 0.72 + (i % 5) * 0.08;
        const ringCenter = isLeftRing ? cx - sep : cx + sep;
        pts.push({
          x: ringCenter + Math.cos(angle) * rx * 0.68 * band,
          y: cy + Math.sin(angle) * ry * band,
        });
      }
      return pts;
    };

    const assignTargets = (phase: number) => {
      const morphParticles = particles.filter((p) => p.role === 'morph');
      let pts: { x: number; y: number }[] = [];

      if (phase === 0) {
        pts = sampleExchangeOrbitPoints();
      } else if (phase === 1) {
        pts = sampleTextPoints('SKILLSWAP');
      } else if (phase === 2) {
        pts = sampleHeartPoints();
      } else {
        pts = sampleTextPoints('GROW');
      }

      if (pts.length === 0) return;

      morphParticles.forEach((p, idx) => {
        const pt = pts[Math.floor((idx / morphParticles.length) * pts.length) % pts.length];
        p.tx = pt.x;
        p.ty = pt.y;
      });
    };

    const setSize = () => {
      const dpr = 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      assignTargets(phaseRef.current);
    };

    setSize();
    let lastPhase = phaseRef.current;

    const onMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    const onMouseLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave, { passive: true });
    window.addEventListener('resize', setSize, { passive: true });

    let lastFrameTime = 0;
    const FRAME_INTERVAL_MS = 48;

    const render = (now: number = performance.now()) => {
      if (!prefersReducedMotion) {
        animationId = window.requestAnimationFrame(render);
      }

      if (now - lastFrameTime < FRAME_INTERVAL_MS && lastFrameTime !== 0) {
        return;
      }
      lastFrameTime = now;

      if (lastPhase !== phaseRef.current) {
        lastPhase = phaseRef.current;
        assignTargets(lastPhase);
      }

      timeTick += 0.045;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReducedMotion) {
          if (p.role === 'morph') {
            const swayX = Math.sin(timeTick + p.phaseOffset) * 3.0;
            const swayY = Math.cos(timeTick * 0.9 + p.phaseOffset) * 3.0;
            const dxTarget = p.tx + swayX - p.x;
            const dyTarget = p.ty + swayY - p.y;
            p.vx += dxTarget * 0.045;
            p.vy += dyTarget * 0.045;

            const dxMouse = p.x - pointer.x;
            const dyMouse = p.y - pointer.y;
            const dist = Math.hypot(dxMouse, dyMouse);
            if (dist < 120 && dist > 1) {
              const push = ((120 - dist) / 120) * 2.5;
              p.vx += (dxMouse / dist) * push;
              p.vy += (dyMouse / dist) * push;
            }

            p.vx *= 0.84;
            p.vy *= 0.84;
            p.x += p.vx;
            p.y += p.vy;
          } else {
            const dxMouse = p.x - pointer.x;
            const dyMouse = p.y - pointer.y;
            const dist = Math.hypot(dxMouse, dyMouse);
            if (dist < 130 && dist > 1) {
              const push = ((130 - dist) / 130) * 0.25;
              p.ambVx += (dxMouse / dist) * push;
              p.ambVy += (dyMouse / dist) * push;
            }

            p.ambVx *= 0.992;
            p.ambVy = p.ambVy * 0.992 - 0.004;
            if (p.ambVy < -0.55) p.ambVy = -0.55;
            p.x += p.ambVx + Math.sin(timeTick + p.phaseOffset) * 0.22;
            p.y += p.ambVy;
            p.rot += p.rotSpeed;

            if (p.x < -30) p.x = width + 30;
            if (p.x > width + 30) p.x = -30;
            if (p.y < -30) p.y = height + 30;
            if (p.y > height + 30) p.y = -30;
          }
        } else if (p.role === 'morph') {
          p.x = p.tx;
          p.y = p.ty;
        }

        const [r, g, b] = TONE_COLORS[p.tone];
        const pulse = 0.24 + (Math.sin(timeTick * 1.4 + p.phaseOffset) * 0.5 + 0.5) * 0.24;

        if (p.role === 'morph') {
          const alpha = Math.min(0.42, pulse + 0.06);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
          ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        } else {
          const flipScale = 0.35 + Math.abs(Math.cos(timeTick * 1.6 + p.phaseOffset)) * 0.65;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, flipScale);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(pulse * 0.9).toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.65, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.65, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    };

    render(performance.now());

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('resize', setSize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
