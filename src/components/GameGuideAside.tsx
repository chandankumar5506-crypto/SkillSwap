import { useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Coins,
  Compass,
  ShieldAlert,
  Sparkles,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Booking, LedgerEntry, Member, TabId } from '../types/skillswap';
import { MAX_ACTIVE_BOOKINGS } from '../utils/skillswapLogic';

interface GameGuideAsideProps {
  isOpen: boolean;
  onClose: () => void;
  activeMember: Member;
  balance: number;
  bookings: Booking[];
  ledger: LedgerEntry[];
  hasTestedBlock: boolean;
  isTimeSimulatedPlus2h: boolean;
  onJumpToTab: (tab: TabId) => void;
}

interface QuestItem {
  id: string;
  title: string;
  hint: string;
  done: boolean;
  targetTab: TabId;
  tabLabel: string;
}

export function GameGuideAside({
  isOpen,
  onClose,
  activeMember,
  balance,
  bookings,
  ledger,
  hasTestedBlock,
  isTimeSimulatedPlus2h,
  onJumpToTab,
}: GameGuideAsideProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const activeBookedCount = bookings.filter(
    (b) => b.learnerId === activeMember.id && b.status === 'Booked'
  ).length;

  const hasBooked =
    bookings.some((b) => b.learnerId === activeMember.id) ||
    ledger.some((e) => e.memberId === activeMember.id && e.type === 'Booking');

  const hasCancelled = bookings.some(
    (b) => b.learnerId === activeMember.id && b.status === 'Cancelled'
  );

  const hasMentorCompleted = bookings.some(
    (b) => b.mentorId === activeMember.id && b.status === 'Completed'
  );

  const hasRated = bookings.some(
    (b) =>
      b.learnerId === activeMember.id &&
      b.status === 'Completed' &&
      b.ratingGiven !== undefined
  );

  const quests: QuestItem[] = [
    {
      id: 'quest-book',
      title: 'Book a skill session',
      hint: 'Pick any open slot on another mentor’s offer in the Marketplace.',
      done: hasBooked,
      targetTab: 'marketplace',
      tabLabel: 'Marketplace',
    },
    {
      id: 'quest-block',
      title: 'Test a blocked rule',
      hint: 'Click "Your Offer", "FULLY BOOKED", an overlapping slot, or a locked completion button.',
      done: hasTestedBlock,
      targetTab: 'marketplace',
      tabLabel: 'Marketplace',
    },
    {
      id: 'quest-cancel',
      title: 'Cancel a session (2-hr refund rule)',
      hint: 'Cancel a Booked session to test 100% (>=2h) or 50% (<2h) credit refunds.',
      done: hasCancelled,
      targetTab: 'sessions',
      tabLabel: 'My Sessions',
    },
    {
      id: 'quest-complete',
      title: 'Complete a mentoring session',
      hint: 'Mark a past-start Booked session Completed on Mentor Desk (try the +2 Hours clock button).',
      done: hasMentorCompleted,
      targetTab: 'mentor',
      tabLabel: 'Mentor Desk',
    },
    {
      id: 'quest-rate',
      title: 'Rate a completed session',
      hint: 'Give 1–5 stars once after a session you booked is marked Completed.',
      done: hasRated,
      targetTab: 'sessions',
      tabLabel: 'My Sessions',
    },
  ];

  const completedCount = quests.filter((q) => q.done).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="game-guide-aside"
          role="dialog"
          aria-modal="true"
          aria-labelledby="aside-guide-title"
          className="fixed inset-0 z-[55] flex justify-end"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80"
            aria-hidden="true"
          />

          {/* Right-hand slide-over panel on desktop / full-height drawer on mobile */}
          <motion.aside
            initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-full flex-col border-l-2 border-[#FACC15] bg-[#090909] text-white shadow-2xl sm:max-w-lg"
          >
            {/* Aside Header */}
            <div className="flex items-start justify-between gap-4 border-b border-neutral-800 bg-[#0D0D0D] px-5 py-4 sm:px-6">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#FACC15]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ASIDE GUIDE · PLAYER: {activeMember.name.toUpperCase()}</span>
                </div>
                <h2
                  id="aside-guide-title"
                  className="mt-1 font-display text-3xl font-extrabold uppercase tracking-wide text-white"
                >
                  GAME GUIDE <span className="text-[#FACC15]">/ RULES</span>
                </h2>
                <p className="mt-0.5 font-mono text-xs text-neutral-400 tabular-nums">
                  {balance} CREDITS · {activeBookedCount}/{MAX_ACTIVE_BOOKINGS} ACTIVE BOOKINGS ·{' '}
                  {isTimeSimulatedPlus2h ? '+2H SIM ON' : 'LIVE CLOCK'}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Game Guide Aside"
                className="inline-flex items-center gap-1.5 border border-neutral-700 bg-[#141414] px-3 py-1.5 font-mono text-xs font-bold uppercase text-neutral-200 transition-colors hover:border-[#FACC15] hover:text-[#FACC15] focus-visible:outline-2 focus-visible:outline-[#FACC15]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-7 sm:px-6">
              {/* SECTION 1: 3-STEP QUICK START */}
              <section aria-labelledby="aside-quick-start">
                <div className="flex items-center gap-2 border-b border-neutral-800 pb-2">
                  <Compass className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                  <h3
                    id="aside-quick-start"
                    className="font-display text-2xl font-extrabold uppercase tracking-wide text-white"
                  >
                    1. 3-STEP <span className="text-[#FACC15]">QUICK START</span>
                  </h3>
                </div>

                <ol className="mt-3 space-y-2.5">
                  <li className="flex items-start gap-3 border border-neutral-800 bg-[#111111] p-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#FACC15] font-mono text-xs font-bold text-black">
                      01
                    </span>
                    <div>
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                        Pick a Player &amp; Start With 10 Credits
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-neutral-300">
                        Use the top Member dropdown to play as Player 1, Player 2, Player 3, or
                        Player 4 (no login needed). Every member starts with 10 credits.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3 border border-neutral-800 bg-[#111111] p-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#FACC15] font-mono text-xs font-bold text-black">
                      02
                    </span>
                    <div>
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                        Book a Session or Teach on Mentor Desk
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-neutral-300">
                        Spend 1–5 credits to book 30 or 60-min peer slots in the Marketplace, or
                        publish offers and teach sessions on Mentor Desk to earn credits.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3 border border-neutral-800 bg-[#111111] p-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#FACC15] font-mono text-xs font-bold text-black">
                      03
                    </span>
                    <div>
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                        Track Status, Refunds &amp; Ratings
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-neutral-300">
                        Check My Sessions to cancel or rate completed lessons 1–5 stars, and audit
                        every credit move inside your Credit Wallet ledger.
                      </p>
                    </div>
                  </li>
                </ol>
              </section>

              {/* SECTION 2: ARENA RULEBOOK (PLAIN ENGLISH) */}
              <section aria-labelledby="aside-rulebook">
                <div className="flex items-center gap-2 border-b border-neutral-800 pb-2">
                  <ShieldAlert className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                  <h3
                    id="aside-rulebook"
                    className="font-display text-2xl font-extrabold uppercase tracking-wide text-white"
                  >
                    2. ARENA RULEBOOK <span className="text-[#FACC15]">(PLAIN ENGLISH)</span>
                  </h3>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="border border-neutral-800 bg-[#111111] p-3.5 space-y-1">
                    <p className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#FACC15]">
                      <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>10-Credit Start Math</span>
                    </p>
                    <p className="text-xs leading-relaxed text-neutral-300">
                      Wallet balance always equals{' '}
                      <strong className="text-white">10 + sum of ledger entries</strong>.
                    </p>
                  </div>

                  <div className="border border-neutral-800 bg-[#111111] p-3.5 space-y-1">
                    <p className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#FACC15]">
                      <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Max 3 Active &amp; No Self-Book</span>
                    </p>
                    <p className="text-xs leading-relaxed text-neutral-300">
                      Max <strong className="text-white">3 Booked sessions</strong> at once. You
                      cannot book your own offer.
                    </p>
                  </div>

                  <div className="border border-neutral-800 bg-[#111111] p-3.5 space-y-1">
                    <p className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#FACC15]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>No Overlaps &amp; 2-Hr Refund</span>
                    </p>
                    <p className="text-xs leading-relaxed text-neutral-300">
                      Overlapping times are blocked. Cancel{' '}
                      <strong className="text-emerald-400">&ge;2h</strong> early = 100% refund;{' '}
                      <strong className="text-[#FACC15]">&lt;2h</strong> = 50% rounded down.
                    </p>
                  </div>

                  <div className="border border-neutral-800 bg-[#111111] p-3.5 space-y-1">
                    <p className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#FACC15]">
                      <Star className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Start-Time Payout &amp; Rating</span>
                    </p>
                    <p className="text-xs leading-relaxed text-neutral-300">
                      Mentors mark Completed <strong className="text-white">only after</strong>{' '}
                      start time passes. Rate Completed sessions once (1–5 stars).
                    </p>
                  </div>
                </div>
              </section>

              {/* SECTION 3: LIVE SELF-TEST QUESTS */}
              <section aria-labelledby="aside-quests">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                    <h3
                      id="aside-quests"
                      className="font-display text-2xl font-extrabold uppercase tracking-wide text-white"
                    >
                      3. LIVE SELF-TEST <span className="text-[#FACC15]">QUESTS</span>
                    </h3>
                  </div>
                  <span className="border border-neutral-700 bg-[#141414] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#FACC15]">
                    {completedCount}/{quests.length} DONE
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-2 w-full border border-neutral-800 bg-[#121212]">
                  <div
                    className="h-full bg-[#FACC15] transition-all duration-300"
                    style={{ width: `${(completedCount / quests.length) * 100}%` }}
                  />
                </div>

                <ul className="mt-3 space-y-2.5">
                  {quests.map((quest) => (
                    <li
                      key={quest.id}
                      className={`flex items-start justify-between gap-3 border p-3.5 transition-colors ${
                        quest.done
                          ? 'border-emerald-500/50 bg-emerald-950/20'
                          : 'border-neutral-800 bg-[#111111]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="mt-0.5 shrink-0">
                          {quest.done ? (
                            <CheckCircle2
                              className="h-4 w-4 text-emerald-400"
                              aria-label="Completed"
                            />
                          ) : (
                            <Circle
                              className="h-4 w-4 text-neutral-600"
                              aria-label="Pending"
                            />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`font-mono text-xs font-bold uppercase tracking-wider ${
                              quest.done ? 'text-emerald-300' : 'text-white'
                            }`}
                          >
                            {quest.title}
                          </p>
                          <p className="mt-0.5 text-xs leading-snug text-neutral-400">
                            {quest.hint}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onJumpToTab(quest.targetTab)}
                        className="inline-flex shrink-0 items-center gap-1 border border-neutral-700 bg-[#171717] px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase text-[#FACC15] transition-colors hover:border-[#FACC15] hover:bg-[#FACC15] hover:text-black whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#FACC15]"
                      >
                        <span>Jump to {quest.tabLabel}</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Aside Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-800 bg-[#0D0D0D] px-5 py-3.5 sm:px-6">
              <span className="font-mono text-[11px] text-neutral-400">
                TIP: CLICK <strong className="text-white">+2 HOURS</strong> ON THE CLOCK TO TEST LATE REFUNDS
              </span>
              <button
                type="button"
                onClick={() => onJumpToTab('marketplace')}
                className="bg-[#FACC15] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-yellow-300 whitespace-nowrap"
              >
                Jump to Marketplace
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
