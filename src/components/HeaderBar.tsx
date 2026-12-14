import {
  ArrowLeftRight,
  BookOpen,
  CalendarDays,
  Coins,
  GraduationCap,
  LayoutGrid,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { Member, TabId } from '../types/skillswap';
import { TimeClockWidget } from './TimeClockWidget';

interface HeaderBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  members: Member[];
  activeMember: Member;
  balance: number;
  onSwitchMember: (memberId: string) => void;
  simulatedOffsetHours: number;
  onAdvanceTwoHours: () => void;
  onResetClock: () => void;
  onResetDemo: () => void;
  activeBookedCount: number;
  mentorPendingCount: number;
  isAsideOpen: boolean;
  onToggleAside: () => void;
}

const TABS: { id: TabId; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'marketplace', label: 'Marketplace', icon: LayoutGrid },
  { id: 'wallet', label: 'Credit Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarDays },
  { id: 'mentor', label: 'Mentor Desk', icon: GraduationCap },
];

export function HeaderBar({
  activeTab,
  onTabChange,
  members,
  activeMember,
  balance,
  onSwitchMember,
  simulatedOffsetHours,
  onAdvanceTwoHours,
  onResetClock,
  onResetDemo,
  activeBookedCount,
  mentorPendingCount,
  isAsideOpen,
  onToggleAside,
}: HeaderBarProps) {
  return (
    <>
      {/* Topmost Bold Bordered Roll Number Strip */}
      <div className="relative z-20 border-b border-neutral-800 bg-[#070707]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="inline-flex items-center border-2 border-[#FACC15] bg-[#121212] px-3 py-1 font-mono text-xs font-bold tracking-widest text-[#FACC15]">
            ROLL NO: 2601010033
          </div>
          <div className="flex items-center gap-3 font-mono text-xs text-neutral-400">
            <span className="uppercase tracking-wider text-neutral-400">
              PEER SKILL EXCHANGE ARENA
            </span>
            <span className="hidden sm:inline text-neutral-700" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline text-neutral-300">
              NO LOGIN · 10 CREDITS START
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Sharp Dark HUD (sticky on md+ so mobile viewport remains unobstructed) */}
      <header className="md:sticky md:top-0 z-30 border-b border-neutral-800 bg-[#0B0B0B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Top Brand + Member Switcher + Live Credit Coin Balance + Guide Aside */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800/90 py-3">
            <button
              type="button"
              onClick={() => onTabChange('marketplace')}
              className="flex items-center gap-3 text-left shrink-0 focus-visible:outline-2 focus-visible:outline-[#FACC15]"
            >
              <div className="flex h-10 w-10 items-center justify-center border border-[#FACC15] bg-[#FACC15] text-black">
                <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold uppercase leading-none tracking-wider">
                  <span className="text-white">SKILL</span>
                  <span className="text-[#FACC15]">SWAP</span>
                </div>
                <p className="mt-0.5 font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-500">
                  LEARN · TRADE · LEVEL UP
                </p>
              </div>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2 border border-neutral-700 bg-[#121212] px-3 py-1.5">
                <span className="flex h-7 w-7 items-center justify-center border border-[#FACC15]/70 bg-[#181404] font-mono text-xs font-bold text-[#FACC15] shrink-0">
                  {activeMember.badgeCode}
                </span>
                <div className="leading-tight">
                  <label
                    htmlFor="switch-member-select"
                    className="block font-mono text-[10px] uppercase tracking-wider text-neutral-400"
                  >
                    Member
                  </label>
                  <select
                    id="switch-member-select"
                    value={activeMember.id}
                    onChange={(e) => onSwitchMember(e.target.value)}
                    aria-label="Switch Member"
                    className="bg-[#121212] pr-2 text-sm font-bold text-white focus:outline-none cursor-pointer"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id} className="bg-[#121212] text-white">
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onTabChange('wallet')}
                title="Open Credit Wallet"
                className="flex items-center gap-2 border-2 border-[#FACC15] bg-[#181404] px-3.5 py-2 text-[#FACC15] transition-colors hover:bg-[#FACC15] hover:text-black whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
              >
                <Coins className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-mono text-base font-bold tabular-nums">{balance}</span>
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  {balance === 1 ? 'credit' : 'credits'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleAside}
                aria-expanded={isAsideOpen}
                aria-controls="game-guide-aside"
                className={`flex items-center gap-1.5 border-2 px-3 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white ${
                  isAsideOpen
                    ? 'border-[#FACC15] bg-[#FACC15] text-black'
                    : 'border-neutral-700 bg-[#121212] text-[#FACC15] hover:border-[#FACC15] hover:bg-[#181404]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>GUIDE / RULES</span>
              </button>
            </div>
          </div>

          {/* 4 Navigation Views + Visual Clock Simulator Widget & Reset Demo Data */}
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 py-2">
            <nav
              className="flex w-full lg:w-auto max-w-full items-center gap-0.5 overflow-x-auto min-w-0"
              aria-label="Primary Navigation"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                const count =
                  tab.id === 'sessions'
                    ? activeBookedCount
                    : tab.id === 'mentor'
                      ? mentorPendingCount
                      : 0;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`relative flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-bold uppercase tracking-wide transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FACC15] ${
                      isActive
                        ? 'text-[#FACC15] border-b-2 border-[#FACC15]'
                        : 'text-neutral-400 hover:text-white border-b-2 border-transparent'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="font-display text-sm sm:text-[15px] tracking-wider">{tab.label}</span>
                    {count > 0 && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? 'text-[#FACC15]' : 'text-neutral-500'
                        }`}
                      >
                        [{count}]
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="flex w-full lg:w-auto max-w-full flex-wrap sm:flex-nowrap items-center gap-2 lg:ml-auto lg:shrink-0">
              <TimeClockWidget
                simulatedOffsetHours={simulatedOffsetHours}
                onAdvanceTwoHours={onAdvanceTwoHours}
                onResetClock={onResetClock}
              />

              <button
                type="button"
                onClick={onResetDemo}
                className="flex items-center gap-1.5 border border-neutral-800 bg-[#111111] px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-300 transition-colors hover:border-red-500/70 hover:text-red-400 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-red-500"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
