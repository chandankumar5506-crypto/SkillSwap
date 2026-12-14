import { useEffect, useRef } from 'react';

interface RainDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
  alpha: number;
}

interface PuddleRipple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
}

// Crisp 3x5 pixel bitmap font for signage inside the 320x180 pixel-art scene
const PIXEL_FONT_3X5: Record<string, string[]> = {
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  K: ['101', '101', '110', '101', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  N: ['101', '111', '111', '111', '101'],
  O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'],
  R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  W: ['101', '101', '111', '111', '101'],
  X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'],
  '&': ['010', '101', '010', '101', '011'],
  '-': ['000', '000', '111', '000', '000'],
  ' ': ['000', '000', '000', '000', '000'],
};

function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  scale: number = 1
) {
  ctx.fillStyle = color;
  const upper = text.toUpperCase();
  let cursorX = Math.round(x);
  const startY = Math.round(y);
  for (let i = 0; i < upper.length; i++) {
    const glyph = PIXEL_FONT_3X5[upper[i]] ?? PIXEL_FONT_3X5[' '];
    for (let row = 0; row < glyph.length; row++) {
      for (let col = 0; col < glyph[row].length; col++) {
        if (glyph[row][col] === '1') {
          ctx.fillRect(cursorX + col * scale, startY + row * scale, scale, scale);
        }
      }
    }
    cursorX += 4 * scale;
  }
}

function drawLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  glowAlpha: number
) {
  const lx = Math.round(x);
  const ly = Math.round(y);

  // Soft warm amber pixel aura (concentric rectangles)
  ctx.fillStyle = `rgba(251, 191, 36, ${0.07 * glowAlpha})`;
  ctx.fillRect(lx - 14, ly - 8, 30, 32);
  ctx.fillStyle = `rgba(251, 191, 36, ${0.12 * glowAlpha})`;
  ctx.fillRect(lx - 8, ly - 4, 18, 22);

  // Bracket & cord
  ctx.fillStyle = '#334155';
  ctx.fillRect(lx, ly - 5, 2, 5);
  // Lantern cap & base
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(lx - 2, ly, 6, 1);
  ctx.fillRect(lx - 2, ly + 6, 6, 1);
  // Glowing lantern core
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(lx - 1, ly + 1, 4, 5);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(lx, ly + 2, 2, 3);
}

function drawWalkingStudent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  frame: number
) {
  const sx = Math.round(x);
  const bob = frame % 2 === 1 ? -1 : 0;
  const sy = Math.round(y) + bob;

  // Ground puddle shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(sx - 2, Math.round(y) + 21, 12, 2);

  // Backpack (behind torso, dark teal with bright yellow #FACC15 strap/trim)
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(sx - 1, sy + 7, 4, 8);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(sx - 1, sy + 8, 3, 2);
  ctx.fillRect(sx, sy + 12, 2, 1);

  // Head & hair
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(sx + 2, sy, 6, 3);
  ctx.fillStyle = '#FDBA74'; // warm face pixel tone
  ctx.fillRect(sx + 3, sy + 2, 5, 4);
  ctx.fillStyle = '#0F172A'; // eye
  ctx.fillRect(sx + 7, sy + 3, 1, 1);

  // Hood / Jacket torso
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(sx + 2, sy + 6, 6, 8);
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(sx + 2, sy + 6, 2, 8);

  // Swinging front arm
  const armOffset = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(sx + 4 + armOffset, sy + 8, 2, 5);

  // Legs (4-frame walk stride)
  ctx.fillStyle = '#1E293B';
  if (frame === 0) {
    ctx.fillRect(sx + 3, sy + 14, 2, 5);
    ctx.fillRect(sx + 6, sy + 14, 2, 5);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx + 3, sy + 19, 3, 2);
    ctx.fillRect(sx + 6, sy + 19, 3, 2);
  } else if (frame === 1) {
    ctx.fillRect(sx + 1, sy + 14, 2, 5);
    ctx.fillRect(sx + 7, sy + 14, 2, 5);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx + 1, sy + 19, 3, 2);
    ctx.fillRect(sx + 7, sy + 19, 3, 2);
  } else if (frame === 2) {
    ctx.fillRect(sx + 4, sy + 14, 2, 5);
    ctx.fillRect(sx + 5, sy + 14, 2, 5);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx + 4, sy + 19, 3, 2);
    ctx.fillRect(sx + 6, sy + 19, 3, 2);
  } else {
    ctx.fillRect(sx + 6, sy + 14, 2, 5);
    ctx.fillRect(sx + 2, sy + 14, 2, 5);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx + 6, sy + 19, 3, 2);
    ctx.fillRect(sx + 2, sy + 19, 3, 2);
  }
}

export function PixelStreetCanvas({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 320;
    const H = 180;
    canvas.width = W;
    canvas.height = H;

    // Seed gentle falling rain
    const drops: RainDrop[] = Array.from({ length: 110 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      speed: 1.5 + Math.random() * 1.1,
      len: 4 + Math.floor(Math.random() * 4),
      alpha: 0.18 + Math.random() * 0.28,
    }));

    const ripples: PuddleRipple[] = Array.from({ length: 12 }, (_, idx) => ({
      x: (idx * 29 + 14) % W,
      y: 148 + (idx * 11) % 28,
      age: Math.random() * 35,
      maxAge: 36,
    }));

    let rafId = 0;
    let lastDrawMs = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      if (!reducedMotion && lastDrawMs > 0 && now - lastDrawMs < 42) {
        rafId = window.requestAnimationFrame(render);
        return;
      }
      lastDrawMs = now;
      const elapsedSec = reducedMotion ? 0 : (now - startTime) / 1000;
      // Smooth subtle camera drift across the street
      const camX = reducedMotion ? 16 : elapsedSec * 14;
      const shimmer = reducedMotion ? 0.94 : 0.86 + 0.14 * Math.sin(elapsedSec * 2.6);
      const shimmerAlt = reducedMotion ? 0.92 : 0.85 + 0.15 * Math.cos(elapsedSec * 2.1);

      ctx.imageSmoothingEnabled = false;

      // 1. Night Rainy Sky Gradient (pixel bands)
      const skyBands = ['#05070E', '#080C18', '#0B1122', '#0F182E', '#13203B'];
      skyBands.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, i * 24, W, 24);
      });

      // Soft distant clouds
      ctx.fillStyle = 'rgba(30, 41, 59, 0.35)';
      ctx.fillRect(Math.round(35 - (camX * 0.08) % 80), 14, 52, 8);
      ctx.fillRect(Math.round(190 - (camX * 0.08) % 80), 22, 68, 9);

      // 2. Far Parallax City Skyline (0.2x)
      const skyOffset = Math.round(camX * 0.2) % 160;
      const buildings = [
        { x: 0, w: 34, h: 78 },
        { x: 36, w: 28, h: 64 },
        { x: 66, w: 42, h: 90 },
        { x: 110, w: 30, h: 72 },
        { x: 142, w: 38, h: 84 },
      ];
      for (let rep = 0; rep < 3; rep++) {
        buildings.forEach((b, bIdx) => {
          const bx = b.x + rep * 180 - skyOffset;
          const by = 122 - b.h;
          ctx.fillStyle = '#0B101D';
          ctx.fillRect(bx, by, b.w, b.h);
          // Warm distant lit apartment windows
          ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
          for (let wy = by + 8; wy < 114; wy += 10) {
            for (let wx = bx + 5; wx < bx + b.w - 6; wx += 8) {
              if ((wx + wy + bIdx) % 3 !== 0) {
                ctx.fillRect(wx, wy, 3, 4);
              }
            }
          }
        });
      }

      // 3. Midground Street Shopfronts & Skill-Swap Booths (0.65x drift)
      const worldOffset = Math.round(camX * 0.65);

      // --- BOOTH 1: "SKILLSWAP" & "CODE & GUITAR" Workshop ---
      const b1x = 18 - worldOffset;
      // Building body
      ctx.fillStyle = '#12151E';
      ctx.fillRect(b1x, 42, 108, 86);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(b1x, 42, 108, 3);
      // Neon Rooftop Sign: "SKILLSWAP"
      ctx.fillStyle = `rgba(250, 204, 21, ${0.14 * shimmer})`;
      ctx.fillRect(b1x + 8, 20, 74, 20);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(b1x + 12, 23, 66, 14);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1;
      ctx.strokeRect(b1x + 12.5, 23.5, 65, 13);
      drawPixelText(ctx, 'SKILLSWAP', b1x + 16, 26, `rgba(250, 204, 21, ${shimmer})`, 1);
      // Warm glowing awning
      ctx.fillStyle = '#92400E';
      ctx.fillRect(b1x + 4, 62, 100, 7);
      ctx.fillStyle = '#FACC15';
      for (let ax = b1x + 6; ax < b1x + 100; ax += 8) {
        ctx.fillRect(ax, 62, 4, 7);
      }
      // Workshop Window (Warm amber glow inside)
      ctx.fillStyle = '#451A03';
      ctx.fillRect(b1x + 10, 74, 88, 46);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
      ctx.fillRect(b1x + 12, 76, 84, 42);
      // Fascia sign: "CODE & GUITAR"
      ctx.fillStyle = '#0B0F19';
      ctx.fillRect(b1x + 14, 50, 78, 9);
      drawPixelText(ctx, 'CODE & GUITAR', b1x + 17, 52, '#38BDF8', 1);
      // Inside window: pixel laptop (blue screen) & acoustic guitar silhouette
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(b1x + 22, 104, 24, 14); // desk
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(b1x + 26, 96, 10, 7); // glowing code screen
      ctx.fillStyle = '#0EA5E9';
      ctx.fillRect(b1x + 28, 98, 6, 1);
      ctx.fillRect(b1x + 28, 100, 4, 1);
      // Acoustic guitar hanging on warm wall
      ctx.fillStyle = '#D97706';
      ctx.fillRect(b1x + 68, 84, 5, 7);
      ctx.fillRect(b1x + 67, 90, 7, 8);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(b1x + 70, 77, 1, 10);
      ctx.fillStyle = '#451A03';
      ctx.fillRect(b1x + 69, 92, 3, 3);
      // Two tiny students exchanging inside
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(b1x + 42, 92, 5, 12);
      ctx.fillRect(ctx.canvas ? b1x + 52 : 0, 92, 5, 12);
      drawLantern(ctx, b1x + 6, 74, shimmer);

      // --- HANGING VERTICAL NEON SIGN: "PEER EXCHANGE" ---
      const peX = b1x + 114;
      ctx.fillStyle = `rgba(56, 189, 248, ${0.14 * shimmerAlt})`;
      ctx.fillRect(peX - 4, 42, 66, 26);
      ctx.fillStyle = '#080D1A';
      ctx.fillRect(peX, 46, 58, 18);
      ctx.strokeStyle = `rgba(56, 189, 248, ${shimmerAlt})`;
      ctx.strokeRect(peX + 0.5, 46.5, 57, 17);
      drawPixelText(ctx, 'PEER', peX + 5, 49, `rgba(255, 255, 255, ${shimmerAlt})`, 1);
      drawPixelText(ctx, 'EXCHANGE', peX + 5, 56, `rgba(56, 189, 248, ${shimmerAlt})`, 1);

      // --- BOOTH 2: "TIME-CREDIT TOKENS" Booth ---
      const b2x = b1x + 178;
      ctx.fillStyle = '#14131D';
      ctx.fillRect(b2x, 54, 88, 74);
      ctx.fillStyle = '#292524';
      ctx.fillRect(b2x, 54, 88, 3);
      // Neon Sign: "TIME-CREDIT TOKENS"
      ctx.fillStyle = `rgba(250, 204, 21, ${0.14 * shimmer})`;
      ctx.fillRect(b2x + 4, 34, 82, 18);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(b2x + 6, 36, 78, 15);
      ctx.strokeStyle = '#FACC15';
      ctx.strokeRect(b2x + 6.5, 36.5, 77, 14);
      drawPixelText(ctx, 'TIME-CREDIT', b2x + 10, 38, `rgba(250, 204, 21, ${shimmer})`, 1);
      drawPixelText(ctx, 'TOKENS', b2x + 22, 44, '#FFFFFF', 1);
      // Counter window + glowing coin emblem
      ctx.fillStyle = '#291D09';
      ctx.fillRect(b2x + 12, 74, 64, 36);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.2)';
      ctx.fillRect(b2x + 14, 76, 60, 32);
      // Pixel Coin Token icon in counter
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(b2x + 39, 82, 10, 10);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(b2x + 41, 84, 6, 6);
      ctx.fillStyle = '#854D0E';
      ctx.fillRect(b2x + 43, 85, 2, 4);
      // Counter ledge
      ctx.fillStyle = '#78350F';
      ctx.fillRect(b2x + 8, 106, 72, 4);
      drawLantern(ctx, b2x + 84, 72, shimmerAlt);

      // --- BOOTH 3: "SKILL BADGES" Stand ---
      const b3x = b2x + 98;
      ctx.fillStyle = '#11161F';
      ctx.fillRect(b3x, 64, 78, 64);
      // Sign: "SKILL BADGES"
      ctx.fillStyle = `rgba(52, 211, 153, ${0.13 * shimmerAlt})`;
      ctx.fillRect(b3x + 6, 48, 66, 14);
      ctx.fillStyle = '#07130F';
      ctx.fillRect(b3x + 8, 50, 62, 11);
      ctx.strokeStyle = '#34D399';
      ctx.strokeRect(b3x + 8.5, 50.5, 61, 10);
      drawPixelText(ctx, 'SKILL BADGES', b3x + 11, 53, '#34D399', 1);
      // Colorful illuminated badge display stand
      ctx.fillStyle = '#0B1218';
      ctx.fillRect(b3x + 10, 74, 58, 38);
      const badgeColors = ['#38BDF8', '#FB923C', '#A78BFA', '#34D399', '#FACC15'];
      badgeColors.forEach((col, idx) => {
        const rx = b3x + 14 + idx * 10;
        ctx.fillStyle = col;
        ctx.fillRect(rx, 84, 7, 8);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rx + 2, 86, 3, 3);
      });
      drawLantern(ctx, b3x + 6, 74, shimmer);

      // 4. Sidewalk & Curb (y = 128..142)
      ctx.fillStyle = '#1E2433';
      ctx.fillRect(0, 128, W, 12);
      ctx.fillStyle = '#2B3347';
      for (let tx = -(Math.round(camX) % 24); tx < W; tx += 24) {
        ctx.fillRect(tx, 128, 1, 12);
      }
      // Curb lip
      ctx.fillStyle = '#0F141F';
      ctx.fillRect(0, 140, W, 3);

      // Warm pool reflections on sidewalk under booths
      ctx.fillStyle = `rgba(250, 204, 21, ${0.1 * shimmer})`;
      ctx.fillRect(b1x + 8, 129, 86, 10);
      ctx.fillRect(b2x + 12, 129, 64, 10);
      ctx.fillStyle = `rgba(52, 211, 153, ${0.09 * shimmerAlt})`;
      ctx.fillRect(b3x + 10, 129, 58, 10);

      // 5. Wet Asphalt Street with Shimmering Neon Reflections (y = 143..180)
      ctx.fillStyle = '#06080F';
      ctx.fillRect(0, 143, W, 37);

      // Rippled horizontal reflection slices of signs & lanterns
      for (let ry = 146; ry < 178; ry += 2) {
        const rippleX = reducedMotion ? 0 : Math.round(Math.sin(elapsedSec * 4 + ry * 0.4) * 2);
        const fade = Math.max(0.03, 0.18 - (ry - 146) * 0.004);
        // SKILLSWAP yellow reflection
        ctx.fillStyle = `rgba(250, 204, 21, ${fade * shimmer})`;
        ctx.fillRect(b1x + 16 + rippleX, ry, 52, 1);
        // PEER EXCHANGE cyan reflection
        ctx.fillStyle = `rgba(56, 189, 248, ${fade * shimmerAlt})`;
        ctx.fillRect(peX + 4 - rippleX, ry, 48, 1);
        // TIME-CREDIT yellow reflection
        ctx.fillStyle = `rgba(250, 204, 21, ${fade * shimmer})`;
        ctx.fillRect(b2x + 14 + rippleX, ry, 58, 1);
        // SKILL BADGES mint reflection
        ctx.fillStyle = `rgba(52, 211, 153, ${fade * shimmerAlt})`;
        ctx.fillRect(b3x + 12 - rippleX, ry, 50, 1);
      }

      // 6. Walking Student with Backpack along the sidewalk
      const studentX = reducedMotion ? 116 : 62 + elapsedSec * 22;
      const walkFrame = reducedMotion ? 1 : Math.floor(elapsedSec * 7) % 4;
      drawWalkingStudent(ctx, studentX, 112, walkFrame);

      // 7. Gentle Falling Rain + Puddle Splashes
      drops.forEach((d) => {
        if (!reducedMotion) {
          d.x -= d.speed * 0.25;
          d.y += d.speed;
          if (d.y > H) {
            d.y = -6;
            d.x = Math.random() * (W + 30);
          }
          if (d.x < -8) d.x = W + 8;
        }
        ctx.fillStyle = `rgba(186, 230, 253, ${d.alpha})`;
        ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, d.len);
      });

      ripples.forEach((r) => {
        if (!reducedMotion) {
          r.age += 1;
          if (r.age >= r.maxAge) {
            r.age = 0;
            r.x = Math.floor(Math.random() * W);
            r.y = 146 + Math.floor(Math.random() * 28);
          }
        }
        const radius = Math.floor((r.age / r.maxAge) * 6) + 1;
        const alpha = (1 - r.age / r.maxAge) * 0.25;
        ctx.strokeStyle = `rgba(186, 230, 253, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(
          Math.round(r.x - radius),
          Math.round(r.y),
          radius * 2,
          2
        );
      });

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Animated rainy evening pixel-art street featuring SKILLSWAP, PEER EXCHANGE, CODE & GUITAR, TIME-CREDIT TOKENS, and SKILL BADGES booths with a student walking past"
      className="h-full w-full object-cover [image-rendering:pixelated]"
    />
  );
}
