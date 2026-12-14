import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface MorphParticle {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
  tone: 'yellow' | 'white' | 'amber';
}

interface ParticleMorphFinaleProps {
  nameText: string;
  thirdLabel?: string;
}

export function ParticleMorphFinale({ nameText, thirdLabel = 'GROW' }: ParticleMorphFinaleProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phaseIndex, setPhaseIndex] = useState(1);
  const phaseRef = useRef(1);

  useEffect(() => {
    phaseRef.current = phaseIndex;
  }, [phaseIndex]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setPhaseIndex((prev) => (prev + 1) % 4);
    }, 4400);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = canvas.parentElement?.clientWidth || 960;
    let height = canvas.parentElement?.clientHeight || 360;
    const pointer = { x: -9999, y: -9999 };
    let animId = 0;
    let isVisible = false;

    const MAX_PARTICLES = 150;
    const particles: MorphParticle[] = Array.from({ length: MAX_PARTICLES }, (_, i) => {
      const startX = width / 2 + (Math.random() - 0.5) * 140;
      const startY = height * 0.28 + (Math.random() - 0.5) * 80;
      return {
        x: startX,
        y: startY,
        px: startX,
        py: startY,
        vx: 0,
        vy: 0,
        tx: width / 2,
        ty: height * 0.28,
        size: 1.9 + Math.random() * 2.1,
        tone: i % 3 === 0 ? 'yellow' : i % 3 === 1 ? 'white' : 'amber',
      };
    });

    const sampleTextPoints = (label: string): { x: number; y: number }[] => {
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      if (!octx) return [];

      octx.clearRect(0, 0, width, height);
      const fontSize = Math.min(98, Math.max(48, Math.floor(width / 9.2)));
      octx.font = `800 ${fontSize}px "Barlow Condensed", sans-serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#ffffff';
      octx.fillText(label.toUpperCase(), width / 2, height * 0.27);

      const data = octx.getImageData(0, 0, width, height).data;
      const pts: { x: number; y: number }[] = [];
      const step = width < 640 ? 5 : 6;
      for (let y = 0; y < height * 0.58; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = data[(y * width + x) * 4 + 3];
          if (alpha > 128) {
            pts.push({ x, y });
          }
        }
      }
      return pts;
    };

    const sampleHeartPoints = (): { x: number; y: number }[] => {
      const pts: { x: number; y: number }[] = [];
      const cx = width / 2;
      const cy = height * 0.27;
      const scale = Math.min(3.3, width / 160);

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const t = (i / MAX_PARTICLES) * Math.PI * 2;
        const r = 0.65 + (i % 5) * 0.08;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        pts.push({
          x: cx + hx * scale * r,
          y: cy + hy * scale * r,
        });
      }
      return pts;
    };

    const triggerRadialBurst = () => {
      const cx = width / 2;
      const cy = height * 0.3;
      particles.forEach((p, idx) => {
        const angle = (idx / MAX_PARTICLES) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const speed = 7 + Math.random() * 11;
        p.vx += Math.cos(angle) * speed + (p.x - cx) * 0.04;
        p.vy += Math.sin(angle) * speed + (p.y - cy) * 0.04;
      });
    };

    const assignTargets = (phase: number, burst = false) => {
      if (burst && !prefersReducedMotion) {
        triggerRadialBurst();
      }
      const cleanName = (nameText || 'SKILLSWAP').replace(/\.$/, '').trim() || 'SKILLSWAP';
      if (phase === 0) {
        const cx = width / 2;
        const cy = height * 0.42;
        const rx = Math.min(width * 0.42, 380);
        const ry = height * 0.36;
        particles.forEach((p, idx) => {
          const angle = (idx / MAX_PARTICLES) * Math.PI * 2 + (idx % 7) * 0.1;
          const radiusFactor = 0.5 + (idx % 9) * 0.07;
          p.tx = cx + Math.cos(angle) * rx * radiusFactor;
          p.ty = cy + Math.sin(angle) * ry * radiusFactor;
        });
        return;
      }

      const pts =
        phase === 1
          ? sampleTextPoints(cleanName)
          : phase === 2
            ? sampleHeartPoints()
            : sampleTextPoints(thirdLabel);

      if (pts.length === 0) return;

      particles.forEach((p, idx) => {
        const pt = pts[Math.floor((idx / MAX_PARTICLES) * pts.length) % pts.length];
        p.tx = pt.x;
        p.ty = pt.y;
      });
    };

    const setupSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = 1;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      assignTargets(phaseRef.current, false);
    };

    setupSize();
    let lastPhase = phaseRef.current;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    canvas.addEventListener('mousemove', handleMouseMove, { passive: true });
    canvas.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    window.addEventListener('resize', setupSize, { passive: true });

    let lastFrame = 0;
    const tick = (now: number = performance.now()) => {
      if (!prefersReducedMotion && isVisible) {
        animId = window.requestAnimationFrame(tick);
      } else {
        animId = 0;
      }

      if (now - lastFrame < 42 && lastFrame !== 0) {
        return;
      }
      lastFrame = now;

      if (lastPhase !== phaseRef.current) {
        lastPhase = phaseRef.current;
        assignTargets(lastPhase, true);
      }

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.px = p.x;
        p.py = p.y;

        if (!prefersReducedMotion) {
          const dxTarget = p.tx - p.x;
          const dyTarget = p.ty - p.y;
          p.vx += dxTarget * 0.05;
          p.vy += dyTarget * 0.05;

          const dxMouse = p.x - pointer.x;
          const dyMouse = p.y - pointer.y;
          const dist = Math.hypot(dxMouse, dyMouse);
          if (dist < 90 && dist > 1) {
            const force = ((90 - dist) / 90) * 2.2;
            p.vx += (dxMouse / dist) * force;
            p.vy += (dyMouse / dist) * force;
          }

          p.vx *= 0.84;
          p.vy *= 0.84;
          p.x += p.vx;
          p.y += p.vy;
        } else {
          p.x = p.tx;
          p.y = p.ty;
        }

        const fill =
          p.tone === 'yellow'
            ? 'rgba(250, 204, 21, 0.92)'
            : p.tone === 'white'
              ? 'rgba(255, 255, 255, 0.9)'
              : 'rgba(245, 158, 11, 0.88)';

        const speed = Math.hypot(p.x - p.px, p.y - p.py);
        if (speed > 2.2) {
          ctx.strokeStyle = fill;
          ctx.lineWidth = Math.max(1.2, p.size * 0.75);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }

        ctx.fillStyle = fill;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible && !animId && !prefersReducedMotion) {
          animId = window.requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    tick(performance.now());

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animId);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', setupSize);
    };
  }, [nameText, thirdLabel]);

  const phaseLabels = ['SPARKS', nameText || 'SKILLSWAP', 'COMMUNITY', thirdLabel];

  return (
    <div className="relative h-full w-full">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="relative z-20 flex justify-end p-4">
        <button
          type="button"
          onClick={() => setPhaseIndex((prev) => (prev + 1) % 4)}
          className="inline-flex items-center gap-1.5 border border-white/20 bg-[#070707]/85 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FACC15] transition-colors hover:border-[#FACC15]"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>MODE: {phaseLabels[phaseIndex]}</span>
        </button>
      </div>
    </div>
  );
}
