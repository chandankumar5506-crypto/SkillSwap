import { useEffect } from 'react';
import { FastForward } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PixelStreetCanvas } from './PixelStreetCanvas';

interface OpeningIntroProps {
  visible: boolean;
  onFinish: () => void;
}

const INTRO_DURATION_MS = 900;

export function OpeningIntro({ visible, onFinish }: OpeningIntroProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;

  useEffect(() => {
    if (!visible) return;
    const durationMs = shouldReduceMotion ? 450 : INTRO_DURATION_MS;
    const timer = window.setTimeout(() => {
      onFinish();
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [visible, shouldReduceMotion, onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="skillswap-opening-intro"
          role="region"
          aria-label="SKILLSWAP opening sequence"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 1.01 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[60] flex flex-col justify-between overflow-hidden bg-[#05060A] select-none"
        >
          {/* Subtle, compact rainy pixel-art street backdrop */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-35">
            <div className="h-[72%] w-full max-w-5xl overflow-hidden border-y border-neutral-800/80">
              <PixelStreetCanvas reducedMotion={shouldReduceMotion} />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-radial from-black/35 via-black/75 to-[#05060A]"
            />
          </div>

          {/* Top Bar Overlay: Roll No + Skip Intro */}
          <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-7">
            <div className="inline-flex items-center border-2 border-[#FACC15] bg-[#0B0B0B]/95 px-3 py-1 font-mono text-xs font-bold tracking-widest text-[#FACC15]">
              ROLL NO: 2601010033
            </div>

            <button
              type="button"
              onClick={onFinish}
              className="inline-flex items-center gap-1.5 border border-neutral-600 bg-[#0B0B0B]/95 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-[#FACC15] hover:text-[#FACC15] focus-visible:outline-2 focus-visible:outline-[#FACC15]"
            >
              <span>SKIP INTRO</span>
              <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Center Converging SKILLSWAP Swap Arrows & Title Snap */}
          <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 text-center">
            <div className="relative flex h-28 w-full max-w-md items-center justify-center">
              {/* Top-left / Left-moving arrow: shoots left outward, then returns & meets at center */}
              <motion.div
                aria-hidden="true"
                initial={shouldReduceMotion ? { x: -16, y: -10, opacity: 1 } : { x: 0, y: -12, opacity: 0.9 }}
                animate={
                  shouldReduceMotion
                    ? { x: -16, y: -10, opacity: 1 }
                    : {
                        x: [0, -96, 0],
                        y: [-12, -12, -10],
                        scale: [0.95, 1.12, 1],
                        opacity: [0.85, 1, 1],
                      }
                }
                transition={{
                  duration: shouldReduceMotion ? 0.2 : 0.62,
                  times: [0, 0.45, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute flex items-center justify-center"
              >
                <svg width="72" height="28" viewBox="0 0 72 28" fill="none">
                  <path
                    d="M66 14H10M10 14L22 4M10 14L22 24"
                    stroke="#FACC15"
                    strokeWidth="4"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                </svg>
              </motion.div>

              {/* Bottom-right / Right-moving arrow: shoots right outward, then returns & meets at center */}
              <motion.div
                aria-hidden="true"
                initial={shouldReduceMotion ? { x: 16, y: 10, opacity: 1 } : { x: 0, y: 12, opacity: 0.9 }}
                animate={
                  shouldReduceMotion
                    ? { x: 16, y: 10, opacity: 1 }
                    : {
                        x: [0, 96, 0],
                        y: [12, 12, 10],
                        scale: [0.95, 1.12, 1],
                        opacity: [0.85, 1, 1],
                      }
                }
                transition={{
                  duration: shouldReduceMotion ? 0.2 : 0.62,
                  times: [0, 0.45, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute flex items-center justify-center"
              >
                <svg width="72" height="28" viewBox="0 0 72 28" fill="none">
                  <path
                    d="M6 14H62M62 14L50 4M62 14L50 24"
                    stroke="#FFFFFF"
                    strokeWidth="4"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                </svg>
              </motion.div>
            </div>

            {/* SKILLSWAP Title snaps into view right as the swap arrows converge */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.86, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0.15 : 0.22,
                delay: shouldReduceMotion ? 0 : 0.48,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-2 border border-neutral-800 bg-[#090909]/92 px-8 py-4 shadow-2xl"
            >
              <h1 className="font-display text-5xl font-extrabold uppercase leading-none tracking-wider text-white sm:text-7xl">
                SKILL<span className="text-[#FACC15]">SWAP</span>
              </h1>
              <p className="mt-2 font-mono text-xs uppercase tracking-widest text-neutral-300">
                PEER SKILL EXCHANGE · TIME-CREDIT ARENA
              </p>
            </motion.div>
          </div>

          {/* Bottom 0.9s Progress Strip */}
          <div className="relative z-10 mx-auto w-full max-w-md px-5 pb-7 sm:pb-9">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-neutral-400">
              <span>ENTERING ARENA</span>
              <span className="font-bold tabular-nums text-[#FACC15]">0.9S</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden border border-neutral-800 bg-[#121212]">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: shouldReduceMotion ? 0.4 : INTRO_DURATION_MS / 1000,
                  ease: 'linear',
                }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-[#FACC15]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
