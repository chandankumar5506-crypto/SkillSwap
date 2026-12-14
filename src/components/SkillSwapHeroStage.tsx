import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Code2,
  Coins,
  GraduationCap,
  Languages,
  Music,
  Palette,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SkillCategory } from '../types/skillswap';

interface SwapSkillItem {
  id: string;
  peerName: string;
  peerCode: string;
  skillTitle: string;
  category: SkillCategory;
  credits: number;
  trackCode: string;
  accentClass: string;
}

interface SwapPair {
  left: SwapSkillItem;
  right: SwapSkillItem;
}

function getCategoryIcon(category: SkillCategory) {
  switch (category) {
    case 'Coding':
      return Code2;
    case 'Music':
      return Music;
    case 'Design':
      return Palette;
    case 'Languages':
      return Languages;
    case 'Academics':
      return GraduationCap;
  }
}

const SWAP_PAIRS: SwapPair[] = [
  {
    left: {
      id: 'm01-coding',
      peerName: 'Mentor 01',
      peerCode: 'M1',
      skillTitle: 'React & TypeScript',
      category: 'Coding',
      credits: 3,
      trackCode: 'CODE · 60M',
      accentClass: 'text-sky-400 border-sky-500/40 bg-sky-950/35',
    },
    right: {
      id: 'm03-music',
      peerName: 'Mentor 03',
      peerCode: 'M3',
      skillTitle: 'Acoustic Guitar',
      category: 'Music',
      credits: 2,
      trackCode: 'AUDIO · 60M',
      accentClass: 'text-orange-400 border-orange-500/40 bg-orange-950/35',
    },
  },
  {
    left: {
      id: 'm02-design',
      peerName: 'Mentor 02',
      peerCode: 'M2',
      skillTitle: 'Figma UI Systems',
      category: 'Design',
      credits: 3,
      trackCode: 'UI · 60M',
      accentClass: 'text-violet-400 border-violet-500/40 bg-violet-950/35',
    },
    right: {
      id: 'm04-languages',
      peerName: 'Mentor 04',
      peerCode: 'M4',
      skillTitle: 'Spanish Conversation',
      category: 'Languages',
      credits: 2,
      trackCode: 'LANG · 30M',
      accentClass: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/35',
    },
  },
  {
    left: {
      id: 'm04-academics',
      peerName: 'Mentor 04',
      peerCode: 'M4',
      skillTitle: 'Linear Algebra',
      category: 'Academics',
      credits: 2,
      trackCode: 'MATH · 60M',
      accentClass: 'text-amber-400 border-amber-500/40 bg-amber-950/35',
    },
    right: {
      id: 'm01-coding-2',
      peerName: 'Mentor 01',
      peerCode: 'M1',
      skillTitle: 'Python Data Craft',
      category: 'Coding',
      credits: 3,
      trackCode: 'CODE · 30M',
      accentClass: 'text-sky-400 border-sky-500/40 bg-sky-950/35',
    },
  },
];

export function SkillSwapHeroStage() {
  const shouldReduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const firstSwapTimer = window.setTimeout(() => {
      setStep(1);
    }, 950);

    const loopTimer = window.setInterval(() => {
      setStep((prev) => prev + 1);
    }, 3600);

    return () => {
      window.clearTimeout(firstSwapTimer);
      window.clearInterval(loopTimer);
    };
  }, [shouldReduceMotion]);

  const pairIndex = Math.floor(step / 2) % SWAP_PAIRS.length;
  const isSwapped = step % 2 === 1;
  const currentPair = SWAP_PAIRS[pairIndex];

  const leftSlotItem = isSwapped ? currentPair.right : currentPair.left;
  const rightSlotItem = isSwapped ? currentPair.left : currentPair.right;

  return (
    <div className="relative flex h-[285px] sm:h-[305px] w-full items-center justify-center select-none">
      {/* Arcade Wireframe Dashed Exchange Arcs */}
      <svg
        viewBox="0 0 420 260"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d="M 105 90 Q 210 18 315 90"
          stroke="#FACC15"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
        <path
          d="M 315 172 Q 210 242 105 172"
          stroke="#FFFFFF"
          strokeOpacity="0.24"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
      </svg>

      {/* Traveling Yellow Credit Coin */}
      {!shouldReduceMotion && (
        <motion.div
          key={`coin-${step}`}
          initial={{ x: isSwapped ? 100 : -100, y: -42, opacity: 0, scale: 0.75 }}
          animate={{
            x: isSwapped ? [-100, 0, 100] : [100, 0, -100],
            y: [-42, -96, -42],
            opacity: [0, 1, 1, 0],
            scale: [0.85, 1.1, 0.85],
          }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute left-1/2 top-1/2 z-30 -ml-4 -mt-4 flex h-8 w-8 items-center justify-center border border-[#FACC15] bg-[#141106] text-[#FACC15] shadow-md"
        >
          <Coins className="h-4 w-4" aria-hidden="true" />
        </motion.div>
      )}

      {/* Two Peer Skill Cards Swapping Places Smoothly (No Photos / Typographic Arcade Geometry) */}
      <div className="relative z-10 grid w-full max-w-[430px] grid-cols-2 gap-10 sm:gap-14 px-2">
        <AnimatePresence mode="popLayout">
          {[leftSlotItem, rightSlotItem].map((item, slotIdx) => {
            const Icon = getCategoryIcon(item.category);
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={{
                  opacity: 1,
                  y: shouldReduceMotion ? 0 : slotIdx === 0 ? -6 : 6,
                  rotate: shouldReduceMotion ? 0 : slotIdx === 0 ? -2 : 2,
                  scale: 1,
                }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{
                  layout: {
                    type: 'spring',
                    stiffness: 175,
                    damping: 22,
                    mass: 0.9,
                  },
                  opacity: { duration: 0.35 },
                  y: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -4, rotate: 0, scale: 1.02 }}
                className="border border-neutral-700 bg-[#111111]/95 p-2.5 shadow-2xl"
              >
                <div
                  className={`relative flex h-24 sm:h-28 w-full flex-col justify-between border p-2.5 ${item.accentClass}`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-wider">
                    <span>{item.trackCode}</span>
                    <span aria-hidden="true">+</span>
                  </div>
                  <div className="flex items-center justify-center">
                    <Icon className="h-9 w-9" aria-hidden="true" />
                  </div>
                  <div className="flex items-center justify-between font-mono text-[10px] opacity-70">
                    <span aria-hidden="true">+</span>
                    <span>1-ON-1</span>
                  </div>
                </div>

                <div className="mt-2.5 px-0.5 space-y-1">
                  <div className="flex items-center justify-between gap-1 font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                    <span className="truncate">{item.category}</span>
                    <span className="font-bold tabular-nums text-[#FACC15] shrink-0">
                      {item.credits} CR
                    </span>
                  </div>
                  <p className="font-display text-base font-bold uppercase tracking-wide leading-tight text-white truncate">
                    {item.skillTitle}
                  </p>
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <span className="flex h-4.5 w-4.5 items-center justify-center border border-neutral-600 bg-[#1A1A1A] font-mono text-[9px] font-bold text-[#FACC15] shrink-0">
                      {item.peerCode}
                    </span>
                    <span className="font-mono text-[11px] text-neutral-400 truncate">
                      {item.peerName}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Center Rotating SKILLSWAP Interactive Button */}
      <motion.button
        type="button"
        onClick={() => setStep((prev) => prev + 1)}
        title="Trigger skill swap preview"
        aria-label="Preview skill swap animation"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.25, type: 'spring', stiffness: 200, damping: 20 }}
        whileTap={{ scale: 0.94 }}
        className="absolute left-1/2 top-1/2 z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 border-black bg-[#FACC15] text-black shadow-xl transition-colors hover:bg-yellow-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
      >
        <motion.div
          animate={{ rotate: step * 180 }}
          transition={{ type: 'spring', stiffness: 180, damping: 18 }}
        >
          <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
        </motion.div>
      </motion.button>

      {/* Bottom Monospace Stage Caption */}
      <div className="pointer-events-none absolute bottom-0 inset-x-0 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-wider text-neutral-400">
        <span className="text-white">{leftSlotItem.peerName}</span>
        <span className="text-[#FACC15]" aria-hidden="true">
          ↔
        </span>
        <span className="text-white">{rightSlotItem.peerName}</span>
        <span aria-hidden="true">·</span>
        <span>Click center to swap</span>
      </div>
    </div>
  );
}
