import { BookOpen, Compass } from 'lucide-react';
import { Member, TabId } from '../types/skillswap';

interface QuestTutorialBarProps {
  activeMember: Member;
  balance: number;
  activeBookedCount: number;
  isAsideOpen: boolean;
  onOpenAside: () => void;
  onNavigateTab: (tab: TabId) => void;
  onStartQuest: () => void;
}

export function QuestTutorialBar({
  activeMember,
  balance,
  activeBookedCount,
  isAsideOpen,
  onOpenAside,
  onNavigateTab,
  onStartQuest,
}: QuestTutorialBarProps) {
  return (
    <section
      aria-label="How to play tutorial strip"
      className="relative z-20 border-b border-neutral-800 bg-[#090909]/95"
    >
      <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6">
        {/* Quest Bar Top Line */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="border border-[#FACC15] bg-[#FACC15] px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-black">
              QUEST GUIDE
            </span>
            <h2 className="font-display text-lg font-extrabold uppercase tracking-wider text-white sm:text-xl">
              HOW TO PLAY <span className="text-[#FACC15]">(3 QUICK STEPS)</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onStartQuest}
              className="inline-flex items-center gap-1.5 bg-[#FACC15] px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-yellow-300 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Start Quest (Marketplace)</span>
            </button>

            <button
              type="button"
              onClick={onOpenAside}
              aria-expanded={isAsideOpen}
              aria-controls="game-guide-aside"
              className={`inline-flex items-center gap-1.5 border px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#FACC15] ${
                isAsideOpen
                  ? 'border-[#FACC15] bg-[#181404] text-[#FACC15]'
                  : 'border-neutral-700 bg-[#121212] text-neutral-200 hover:border-[#FACC15] hover:text-[#FACC15]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Open Aside Guide &amp; Quests</span>
            </button>
          </div>
        </div>

        {/* 3 Quick Steps Strip */}
        <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigateTab('wallet')}
            className="group flex items-start gap-3 border border-neutral-800 bg-[#0E0E0E] p-3 text-left transition-colors hover:border-[#FACC15] focus-visible:outline-2 focus-visible:outline-[#FACC15]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#FACC15]/60 bg-[#181404] font-mono text-xs font-bold text-[#FACC15]">
              01
            </span>
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-white group-hover:text-[#FACC15] transition-colors">
                Pick a Player (10 Credits Start)
              </p>
              <p className="mt-0.5 text-xs leading-snug text-neutral-400">
                Playing as <strong className="text-white">{activeMember.name}</strong> ({balance}{' '}
                cr). Switch players anytime in the top bar.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('mentor')}
            className="group flex items-start gap-3 border border-neutral-800 bg-[#0E0E0E] p-3 text-left transition-colors hover:border-[#FACC15] focus-visible:outline-2 focus-visible:outline-[#FACC15]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#FACC15]/60 bg-[#181404] font-mono text-xs font-bold text-[#FACC15]">
              02
            </span>
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-white group-hover:text-[#FACC15] transition-colors">
                Book a Skill or Teach on Mentor Desk
              </p>
              <p className="mt-0.5 text-xs leading-snug text-neutral-400">
                Spend credits to learn in Marketplace, or publish offers &amp; earn on Mentor Desk.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenAside}
            className="group flex items-start gap-3 border border-neutral-800 bg-[#0E0E0E] p-3 text-left transition-colors hover:border-[#FACC15] focus-visible:outline-2 focus-visible:outline-[#FACC15]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#FACC15]/60 bg-[#181404] font-mono text-xs font-bold text-[#FACC15]">
              03
            </span>
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-white group-hover:text-[#FACC15] transition-colors">
                Watch the Rules ({activeBookedCount}/3 Active)
              </p>
              <p className="mt-0.5 text-xs leading-snug text-neutral-400">
                Max 3 active bookings, 2-hr refund rule, and complete only after start time passes.
              </p>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
