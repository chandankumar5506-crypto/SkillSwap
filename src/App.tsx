import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, CalendarPlus, Play, Sparkles } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GameGuideAside } from './components/GameGuideAside';
import { HeaderBar } from './components/HeaderBar';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { OpeningIntro } from './components/OpeningIntro';
import { BlueprintReveal } from './components/portfolio/BlueprintReveal';
import {
  BACKGROUND_MOOD_LABELS,
  ParticleBackground,
} from './components/portfolio/ParticleBackground';
import { ParticleMorphFinale } from './components/portfolio/ParticleMorphFinale';
import { QuestTutorialBar } from './components/QuestTutorialBar';
import { SessionsView } from './components/SessionsView';
import { ToastContainer } from './components/ToastContainer';
import { WalletView } from './components/WalletView';
import { createSeedState } from './data/seedData';
import { SkillSwapState, TabId, ToastMessage } from './types/skillswap';
import {
  advanceSimulatedClock,
  bookSkillSlot,
  cancelLearnerBooking,
  completeMentorBooking,
  createMentorOffer,
  CreateOfferInput,
  formatDateTime,
  getEffectiveNow,
  getMemberBalance,
  rateCompletedBooking,
  resetSimulatedClock,
  sanitizeSkillSwapState,
  STORAGE_KEY,
} from './utils/skillswapLogic';

function loadInitialState(): SkillSwapState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as unknown;
    return sanitizeSkillSwapState(parsed, createSeedState);
  } catch {
    return createSeedState();
  }
}

const TESTED_BLOCKS_STORAGE_KEY = 'skillswap_tested_blocks_v3';

function loadTestedBlockMembers(): string[] {
  try {
    const raw = window.localStorage.getItem(TESTED_BLOCKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [state, setState] = useState<SkillSwapState>(loadInitialState);
  const stateRef = useRef<SkillSwapState>(state);
  stateRef.current = state;

  const [activeTab, setActiveTab] = useState<TabId>('marketplace');
  const [realNowMs, setRealNowMs] = useState<number>(() => Date.now());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [bgPhaseIndex, setBgPhaseIndex] = useState<number>(1);
  const [isAsideOpen, setIsAsideOpen] = useState<boolean>(false);
  const [testedBlockMemberIds, setTestedBlockMemberIds] = useState<string[]>(loadTestedBlockMembers);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('autostart') !== '1';
    } catch {
      return true;
    }
  });
  const handleFinishIntro = useCallback(() => setShowIntro(false), []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        TESTED_BLOCKS_STORAGE_KEY,
        JSON.stringify(testedBlockMemberIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [testedBlockMemberIds]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRealNowMs(Date.now());
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setBgPhaseIndex((prev) => (prev + 1) % BACKGROUND_MOOD_LABELS.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, []);

  const pushToast = useCallback(
    (kind: 'success' | 'error', title: string, message: string) => {
      if (kind === 'error') {
        const currentMemberId = stateRef.current.activeMemberId;
        setTestedBlockMemberIds((prev) =>
          prev.includes(currentMemberId) ? prev : [...prev, currentMemberId]
        );
      }
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, kind, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const effectiveNowMs = useMemo(
    () => getEffectiveNow(state, realNowMs),
    [state, realNowMs]
  );

  const activeMember = useMemo(
    () => state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0],
    [state.members, state.activeMemberId]
  );

  const activeBalance = useMemo(
    () => getMemberBalance(state, activeMember.id),
    [state, activeMember.id]
  );

  const activeBookedCount = useMemo(
    () =>
      state.bookings.filter(
        (b) => b.learnerId === activeMember.id && b.status === 'Booked'
      ).length,
    [state.bookings, activeMember.id]
  );

  const mentorPendingCount = useMemo(
    () =>
      state.bookings.filter(
        (b) => b.mentorId === activeMember.id && b.status === 'Booked'
      ).length,
    [state.bookings, activeMember.id]
  );

  const handleSwitchMember = (memberId: string) => {
    const current = stateRef.current;
    const target = current.members.find((m) => m.id === memberId);
    if (!target) return;
    const nextState = { ...current, activeMemberId: memberId };
    stateRef.current = nextState;
    setState(nextState);
    pushToast('success', 'Member Switched', `Now viewing SKILLSWAP as ${target.name}.`);
  };

  const handleAdvanceTwoHours = () => {
    const nowTick = Date.now();
    setRealNowMs(nowTick);
    const nextState = advanceSimulatedClock(stateRef.current, 2);
    stateRef.current = nextState;
    setState(nextState);
    const nextClock = getEffectiveNow(nextState, nowTick);
    pushToast(
      'success',
      `Clock Advanced (+${nextState.simulatedOffsetHours}h)`,
      `Simulated clock is now ${formatDateTime(nextClock)}.`
    );
  };

  const handleResetClock = () => {
    const nowTick = Date.now();
    setRealNowMs(nowTick);
    const nextState = resetSimulatedClock(stateRef.current);
    stateRef.current = nextState;
    setState(nextState);
    const nextClock = getEffectiveNow(nextState, nowTick);
    pushToast(
      'success',
      'Clock Reset to Live Time',
      `Clock restored to ${formatDateTime(nextClock)}.`
    );
  };

  const handleResetDemo = () => {
    const nowTick = Date.now();
    setRealNowMs(nowTick);
    const fresh = createSeedState(nowTick);
    stateRef.current = fresh;
    setState(fresh);
    setTestedBlockMemberIds([]);
    pushToast(
      'success',
      'Demo Data Reset',
      'Restored all 4 members, 12 offers, pre-seeded sessions, and 10-credit starting balances.'
    );
  };

  const handleBookSlot = (offerId: string, slotId: string): boolean => {
    const nowTick = Date.now();
    setRealNowMs(nowTick);
    const result = bookSkillSlot(stateRef.current, offerId, slotId, nowTick);
    if (result.ok && result.nextState) {
      stateRef.current = result.nextState;
      setState(result.nextState);
      pushToast('success', result.title, result.message);
      return true;
    }
    pushToast('error', result.title, result.message);
    return false;
  };

  const handleCancelBooking = (bookingId: string) => {
    const nowTick = Date.now();
    setRealNowMs(nowTick);
    const result = cancelLearnerBooking(stateRef.current, bookingId, nowTick);
    if (result.ok && result.nextState) {
      stateRef.current = result.nextState;
      setState(result.nextState);
      pushToast('success', result.title, result.message);
    } else {
      pushToast('error', result.title, result.message);
    }
  };

  const handleRateBooking = (bookingId: string, stars: number) => {
    const result = rateCompletedBooking(stateRef.current, bookingId, stars);
    if (result.ok && result.nextState) {
      stateRef.current = result.nextState;
      setState(result.nextState);
      pushToast('success', result.title, result.message);
    } else {
      pushToast('error', result.title, result.message);
    }
  };

  const handleCreateOffer = (input: CreateOfferInput): boolean => {
    const nowTick = Date.now();
    setRealNowMs(nowTick);
    const result = createMentorOffer(stateRef.current, input, nowTick);
    if (result.ok && result.nextState) {
      stateRef.current = result.nextState;
      setState(result.nextState);
      pushToast('success', result.title, result.message);
      return true;
    }
    pushToast('error', result.title, result.message);
    return false;
  };

  const handleCompleteBooking = (bookingId: string) => {
    const nowTick = Date.now();
    setRealNowMs(nowTick);
    const result = completeMentorBooking(stateRef.current, bookingId, nowTick);
    if (result.ok && result.nextState) {
      stateRef.current = result.nextState;
      setState(result.nextState);
      pushToast('success', result.title, result.message);
    } else {
      pushToast('error', result.title, result.message);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#070707] text-white">
      {/* 1.2s Optional Opening Sequence wrapped in ErrorBoundary so it can never block the app */}
      <ErrorBoundary onError={handleFinishIntro}>
        <OpeningIntro visible={showIntro} onFinish={handleFinishIntro} />
      </ErrorBoundary>

      {/* Full-Page Dark-Mode Arcade Shard & Morphing Background */}
      <ErrorBoundary>
        <ParticleBackground phaseIndex={bgPhaseIndex} />
      </ErrorBoundary>

      <HeaderBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        members={state.members}
        activeMember={activeMember}
        balance={activeBalance}
        onSwitchMember={handleSwitchMember}
        simulatedOffsetHours={state.simulatedOffsetHours}
        onAdvanceTwoHours={handleAdvanceTwoHours}
        onResetClock={handleResetClock}
        onResetDemo={handleResetDemo}
        activeBookedCount={activeBookedCount}
        mentorPendingCount={mentorPendingCount}
        isAsideOpen={isAsideOpen}
        onToggleAside={() => setIsAsideOpen((prev) => !prev)}
      />

      <QuestTutorialBar
        activeMember={activeMember}
        balance={activeBalance}
        activeBookedCount={activeBookedCount}
        isAsideOpen={isAsideOpen}
        onOpenAside={() => setIsAsideOpen(true)}
        onNavigateTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onStartQuest={() => {
          setIsAsideOpen(false);
          setActiveTab('marketplace');
          window.setTimeout(() => {
            const el = document.getElementById('marketplace-catalog');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }, 80);
        }}
      />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6">
        {activeTab === 'marketplace' && (
          <MarketplaceView
            offers={state.offers}
            members={state.members}
            bookings={state.bookings}
            activeMember={activeMember}
            balance={activeBalance}
            effectiveNowMs={effectiveNowMs}
            onBookSlot={handleBookSlot}
            onOpenSessions={() => setActiveTab('sessions')}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView
            member={activeMember}
            balance={activeBalance}
            ledger={state.ledger}
          />
        )}

        {activeTab === 'sessions' && (
          <SessionsView
            bookings={state.bookings}
            members={state.members}
            activeMember={activeMember}
            effectiveNowMs={effectiveNowMs}
            onCancelBooking={handleCancelBooking}
            onRateBooking={handleRateBooking}
            onNavigateMarketplace={() => setActiveTab('marketplace')}
          />
        )}

        {activeTab === 'mentor' && (
          <MentorDeskView
            offers={state.offers}
            bookings={state.bookings}
            members={state.members}
            activeMember={activeMember}
            effectiveNowMs={effectiveNowMs}
            onCreateOffer={handleCreateOffer}
            onCompleteBooking={handleCompleteBooking}
          />
        )}

        {/* Starburst Arcade Finale CTA */}
        <section className="mt-14">
          <BlueprintReveal>
            <div className="relative h-[360px] sm:h-[400px] w-full overflow-hidden border border-neutral-800 bg-[#0B0B0B]">
              <ErrorBoundary>
                <ParticleMorphFinale nameText="SKILLSWAP" thirdLabel="GROW" />
              </ErrorBoundary>

              <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-end pb-9 px-4 text-center">
                <div className="pointer-events-auto max-w-xl space-y-3.5">
                  <h2 className="font-display text-4xl font-extrabold uppercase tracking-wide text-white sm:text-5xl text-balance">
                    READY TO TRADE <span className="text-[#FACC15]">SKILLS?</span>
                  </h2>
                  <p className="text-sm text-neutral-300">
                    Host a 30 or 60-minute session from the Mentor Desk to earn time credits, or
                    book a peer session in the Marketplace.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('marketplace');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 bg-[#FACC15] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-yellow-300"
                    >
                      <span>Explore Marketplace</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('mentor');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 border border-neutral-700 bg-[#121212] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-[#FACC15] hover:text-[#FACC15]"
                    >
                      <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                      <span>Open Mentor Desk</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </BlueprintReveal>
        </section>
      </main>

      <footer className="relative z-10 border-t border-neutral-800 bg-[#0B0B0B]/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 font-mono text-xs text-neutral-400 sm:px-6">
          <span>SKILLSWAP · PEER SKILL EXCHANGE &amp; TIME-CREDIT ARENA</span>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowIntro(true)}
              className="inline-flex items-center gap-1.5 border border-neutral-700 bg-[#121212] px-3 py-1 text-xs font-bold uppercase text-neutral-200 transition-colors hover:border-[#FACC15] hover:text-[#FACC15] whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay Intro</span>
            </button>
            <button
              type="button"
              onClick={() => setBgPhaseIndex((prev) => (prev + 1) % BACKGROUND_MOOD_LABELS.length)}
              className="inline-flex items-center gap-1.5 border border-neutral-700 bg-[#121212] px-3 py-1 text-xs font-bold uppercase text-[#FACC15] transition-colors hover:border-[#FACC15] whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>BG: {BACKGROUND_MOOD_LABELS[bgPhaseIndex]}</span>
            </button>
            <span className="border border-neutral-700 px-2.5 py-1 font-bold text-white">
              ROLL NO: 2601010033
            </span>
          </div>
        </div>
      </footer>

      <GameGuideAside
        isOpen={isAsideOpen}
        onClose={() => setIsAsideOpen(false)}
        activeMember={activeMember}
        balance={activeBalance}
        bookings={state.bookings}
        ledger={state.ledger}
        hasTestedBlock={testedBlockMemberIds.includes(activeMember.id)}
        isTimeSimulatedPlus2h={state.simulatedOffsetHours > 0}
        onJumpToTab={(tab) => {
          setIsAsideOpen(false);
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
