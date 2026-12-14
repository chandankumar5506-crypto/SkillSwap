import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  Code2,
  Coins,
  GraduationCap,
  Languages,
  Lock,
  Music,
  Palette,
  Search,
  Star,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Booking,
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
} from '../types/skillswap';
import {
  formatDateTime,
  getMemberById,
  getOfferAverageRating,
  getOpenSlotsForOffer,
  MAX_ACTIVE_BOOKINGS,
} from '../utils/skillswapLogic';
import { CategoryBreakdownChart } from './CategoryBreakdownChart';
import { ErrorBoundary } from './ErrorBoundary';
import { BlueprintCardReveal, BlueprintReveal } from './portfolio/BlueprintReveal';
import { SkillSwapHeroStage } from './SkillSwapHeroStage';

interface MarketplaceViewProps {
  offers: SkillOffer[];
  members: Member[];
  bookings: Booking[];
  activeMember: Member;
  balance: number;
  effectiveNowMs: number;
  onBookSlot: (offerId: string, slotId: string) => boolean;
  onOpenSessions: () => void;
}

type SortOption = 'rating_desc' | 'cost_asc' | 'cost_desc' | 'slots_desc';

const CATEGORIES: ('All' | SkillCategory)[] = [
  'All',
  'Coding',
  'Music',
  'Design',
  'Languages',
  'Academics',
];

const LEVELS: ('All' | SkillLevel)[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

function getCategoryTheme(category: SkillCategory) {
  switch (category) {
    case 'Coding':
      return {
        bg: 'bg-sky-950/35',
        border: 'border-sky-500/35',
        accent: 'text-sky-400',
        code: 'CODE TRACK',
        Icon: Code2,
      };
    case 'Music':
      return {
        bg: 'bg-orange-950/35',
        border: 'border-orange-500/35',
        accent: 'text-orange-400',
        code: 'AUDIO TRACK',
        Icon: Music,
      };
    case 'Design':
      return {
        bg: 'bg-violet-950/35',
        border: 'border-violet-500/35',
        accent: 'text-violet-400',
        code: 'DESIGN TRACK',
        Icon: Palette,
      };
    case 'Languages':
      return {
        bg: 'bg-emerald-950/35',
        border: 'border-emerald-500/35',
        accent: 'text-emerald-400',
        code: 'LANG TRACK',
        Icon: Languages,
      };
    case 'Academics':
      return {
        bg: 'bg-amber-950/35',
        border: 'border-amber-500/35',
        accent: 'text-amber-400',
        code: 'ACAD TRACK',
        Icon: GraduationCap,
      };
  }
}

export function MarketplaceView({
  offers,
  members,
  bookings,
  activeMember,
  balance,
  effectiveNowMs,
  onBookSlot,
  onOpenSessions,
}: MarketplaceViewProps) {
  const shouldReduceMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating_desc');
  const [selectedSlotByOffer, setSelectedSlotByOffer] = useState<Record<string, string>>({});

  const activeBookedCount = useMemo(
    () =>
      bookings.filter((b) => b.learnerId === activeMember.id && b.status === 'Booked').length,
    [bookings, activeMember.id]
  );

  const filteredOffers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return offers
      .filter((offer) => {
        if (selectedCategory !== 'All' && offer.category !== selectedCategory) return false;
        if (selectedLevel !== 'All' && offer.level !== selectedLevel) return false;
        if (query) {
          const matchesTitle = offer.title.toLowerCase().includes(query);
          const matchesMentor = offer.mentorName.toLowerCase().includes(query);
          if (!matchesTitle && !matchesMentor) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'cost_asc') return a.creditCost - b.creditCost;
        if (sortBy === 'cost_desc') return b.creditCost - a.creditCost;
        if (sortBy === 'slots_desc') {
          return (
            getOpenSlotsForOffer(b, effectiveNowMs).length -
            getOpenSlotsForOffer(a, effectiveNowMs).length
          );
        }
        return getOfferAverageRating(b) - getOfferAverageRating(a);
      });
  }, [offers, searchQuery, selectedCategory, selectedLevel, sortBy, effectiveNowMs]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'All' || selectedLevel !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
  };

  return (
    <div className="space-y-6">
      {/* Bold Editorial Dark Hero: SKILLSWAP ARENA */}
      <BlueprintReveal immediate>
        <section className="relative overflow-hidden border border-neutral-800 bg-[#0D0D0D]/95 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-4">
              <motion.p
                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 8 }}
                animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#FACC15]"
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>TIME-CREDIT EXCHANGE · 4 MEMBERS · 12 LIVE OFFERS</span>
              </motion.p>

              <motion.h1
                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 12 }}
                animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14 }}
                className="font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-tight text-white sm:text-6xl text-balance"
              >
                SKILLSWAP <span className="text-[#FACC15]">ARENA</span>
              </motion.h1>

              <motion.p
                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
                animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22 }}
                className="max-w-lg text-sm sm:text-base leading-relaxed text-neutral-300"
              >
                Trade focused 30 or 60-minute peer mentoring sessions using time credits. Teach
                what you build, book what you want to learn, and balance every exchange on-ledger.
              </motion.p>

              <motion.div
                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 8 }}
                animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.28 }}
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <div className="flex items-center gap-1.5">
                  {members.map((m, idx) => (
                    <motion.span
                      key={m.id}
                      initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.85 }}
                      animate={shouldReduceMotion ? undefined : { opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 + idx * 0.05, duration: 0.25 }}
                      className="flex h-8 w-8 items-center justify-center border border-neutral-700 bg-[#141414] font-mono text-xs font-bold text-[#FACC15]"
                    >
                      {m.badgeCode}
                    </motion.span>
                  ))}
                </div>
                <p className="font-mono text-xs text-neutral-400">
                  <strong className="text-white">ACTIVE ROSTER:</strong> Player 1 · Player 2 ·
                  Player 3 · Player 4
                </p>
              </motion.div>
            </div>

            <div className="lg:col-span-6">
              <SkillSwapHeroStage />
            </div>
          </div>
        </section>
      </BlueprintReveal>

      {/* 4-Column Sharp Rectangular Stat Strip */}
      <BlueprintReveal immediate delay={0.14}>
        <div className="grid grid-cols-1 divide-y divide-neutral-800 border border-neutral-800 bg-[#0D0D0D]/95 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <div className="flex items-center gap-3.5 p-5">
            <div className="flex h-10 w-10 items-center justify-center border border-neutral-700 bg-[#141414] text-[#FACC15] shrink-0">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-3xl font-extrabold tabular-nums text-white">
                {offers.length}
              </p>
              <p className="font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                Active Offers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-5">
            <div className="flex h-10 w-10 items-center justify-center border border-neutral-700 bg-[#141414] text-white shrink-0">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-3xl font-extrabold tabular-nums text-white">
                {members.length}
              </p>
              <p className="font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                Peer Mentors
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-5">
            <div className="flex h-10 w-10 items-center justify-center border border-[#FACC15]/50 bg-[#181404] text-[#FACC15] shrink-0">
              <Coins className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-3xl font-extrabold tabular-nums text-[#FACC15]">
                {balance}{' '}
                <span className="font-mono text-xs font-semibold uppercase text-neutral-400">
                  {balance === 1 ? 'credit' : 'credits'}
                </span>
              </p>
              <p className="font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                Wallet Balance
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSessions}
            className="flex items-center justify-between gap-3 p-5 text-left transition-colors hover:bg-[#161616]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center border border-emerald-500/40 bg-emerald-950/50 text-emerald-400 shrink-0">
                <Calendar className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-3xl font-extrabold tabular-nums text-white">
                  {activeBookedCount}/{MAX_ACTIVE_BOOKINGS}{' '}
                  <span className="font-mono text-xs font-semibold uppercase text-neutral-400">
                    booked
                  </span>
                </p>
                <p className="font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                  My Sessions
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[#FACC15] shrink-0" aria-hidden="true" />
          </button>
        </div>
      </BlueprintReveal>

      {/* Recharts Category Popularity Breakdown */}
      <BlueprintReveal delay={0.08}>
        <ErrorBoundary>
          <CategoryBreakdownChart
            offers={offers}
            bookings={bookings}
            effectiveNowMs={effectiveNowMs}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </ErrorBoundary>
      </BlueprintReveal>

      {/* Condensed Uppercase MARKETPLACE Header + Controls */}
      <div id="marketplace-catalog" className="space-y-5 scroll-mt-24">
        <div className="flex flex-col gap-2 border-b border-neutral-800 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
              MARKET<span className="text-[#FACC15]">PLACE</span>
            </h2>
            <p className="mt-1 font-mono text-xs uppercase tracking-wider text-neutral-400">
              SEARCH · FILTER BY CATEGORY &amp; LEVEL · BOOK 1-ON-1 SLOTS (MAX {MAX_ACTIVE_BOOKINGS} ACTIVE)
            </p>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-neutral-400">
            <span>
              SHOWING <strong className="text-white">{filteredOffers.length}</strong> /{' '}
              {offers.length}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="border border-[#FACC15]/50 px-2.5 py-1 font-bold uppercase text-[#FACC15] hover:bg-[#FACC15] hover:text-black transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title or mentor label (e.g. Mentor 01)..."
              aria-label="Search skill offers"
              className="w-full border border-neutral-800 bg-[#0D0D0D] py-2.5 pl-10 pr-9 text-sm text-white placeholder:text-neutral-500 focus:border-[#FACC15] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <label htmlFor="level-filter" className="sr-only">
              Filter by Level
            </label>
            <select
              id="level-filter"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
              className="w-full border border-neutral-800 bg-[#0D0D0D] px-3.5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-neutral-200 focus:border-[#FACC15] focus:outline-none"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl} className="bg-[#0D0D0D]">
                  {lvl === 'All' ? 'LEVEL: ALL' : `LEVEL: ${lvl.toUpperCase()}`}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="sort-offers" className="sr-only">
              Sort offers
            </label>
            <select
              id="sort-offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full border border-neutral-800 bg-[#0D0D0D] px-3.5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-neutral-200 focus:border-[#FACC15] focus:outline-none"
            >
              <option value="rating_desc" className="bg-[#0D0D0D]">
                SORT: HIGHEST RATED
              </option>
              <option value="cost_asc" className="bg-[#0D0D0D]">
                SORT: CREDIT COST (LOW → HIGH)
              </option>
              <option value="cost_desc" className="bg-[#0D0D0D]">
                SORT: CREDIT COST (HIGH → LOW)
              </option>
              <option value="slots_desc" className="bg-[#0D0D0D]">
                SORT: MOST OPEN SLOTS
              </option>
            </select>
          </div>
        </div>

        {/* Category Filter Buttons with Atmospheric Thumbnails */}
        <div className="flex flex-wrap items-center gap-2.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            const catTheme = cat === 'All' ? null : getCategoryTheme(cat);
            const CatIcon = catTheme?.Icon;
            const categoryCount =
              cat === 'All'
                ? offers.length
                : offers.filter((o) => o.category === cat).length;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`group inline-flex items-center gap-2.5 border p-1.5 pr-3.5 font-mono text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FACC15] ${
                  active
                    ? 'border-[#FACC15] bg-[#1A1605] text-[#FACC15]'
                    : 'border-neutral-800 bg-[#0D0D0D] text-neutral-300 hover:border-neutral-600 hover:text-white'
                }`}
              >
                {catTheme && CatIcon ? (
                  <span
                    className={`flex h-7 w-8 items-center justify-center border shrink-0 transition-colors ${
                      active
                        ? 'border-[#FACC15] bg-[#FACC15] text-black'
                        : `${catTheme.border} ${catTheme.bg} ${catTheme.accent}`
                    }`}
                  >
                    <CatIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                ) : (
                  <span
                    className={`flex h-7 w-8 items-center justify-center shrink-0 transition-colors ${
                      active ? 'bg-[#FACC15] text-black' : 'bg-neutral-900 text-neutral-300'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}
                <span>{cat === 'All' ? 'All Skills' : cat}</span>
                <span
                  className={`tabular-nums ${active ? 'text-[#FACC15]' : 'text-neutral-500'}`}
                >
                  [{categoryCount}]
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Column Sharp Dark Cards with 3D Perspective Tilt Hover */}
      {filteredOffers.length === 0 ? (
        <div className="border border-neutral-800 bg-[#0D0D0D] p-12 text-center">
          <p className="font-display text-2xl font-bold uppercase text-white">
            NO MATCHING SKILL OFFERS FOUND
          </p>
          <p className="mt-1 text-sm text-neutral-400">
            Try clearing your search or choosing another category and skill level.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 bg-[#FACC15] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-black hover:bg-yellow-300"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredOffers.map((offer, idx) => {
            const mentor = getMemberById(members, offer.mentorId);
            const openSlots = getOpenSlotsForOffer(offer, effectiveNowMs);
            const futureTakenSlots = offer.slots
              .filter((s) => s.isBooked && s.startTimeMs > effectiveNowMs)
              .sort((a, b) => a.startTimeMs - b.startTimeMs);
            const allSelectableSlots = [...openSlots, ...futureTakenSlots];
            const isFullyBooked = openSlots.length === 0;
            const isOwnOffer = offer.mentorId === activeMember.id;
            const avgRating = getOfferAverageRating(offer);
            const selectedSlotId =
              selectedSlotByOffer[offer.id] &&
              allSelectableSlots.some((s) => s.id === selectedSlotByOffer[offer.id])
                ? selectedSlotByOffer[offer.id]
                : openSlots[0]?.id ?? '';
            const theme = getCategoryTheme(offer.category);
            const CategoryIcon = theme.Icon;

            return (
              <BlueprintCardReveal
                key={offer.id}
                delay={Math.min((idx % 3) * 0.08, 0.24)}
              >
                <motion.article
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : { rotateX: 2.5, rotateY: -2.5, y: -4 }
                  }
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="group flex h-full flex-col justify-between overflow-hidden border border-neutral-800 bg-[#0E0E0E]/92 transition-colors hover:border-[#FACC15]"
                >
                  <div>
                    {/* Typographic & Geometric Arcade Header Strip (Zero Photos) */}
                    <div
                      className={`relative border-b border-neutral-800 px-5 py-4 ${theme.bg}`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase tracking-wider">
                        <span className={`inline-flex items-center gap-1.5 ${theme.accent}`}>
                          <CategoryIcon className="h-4 w-4" aria-hidden="true" />
                          <span>{offer.category}</span>
                        </span>
                        <span className="text-neutral-400">{theme.code}</span>
                        <span className="border border-neutral-700 bg-[#0B0B0B] px-2 py-0.5 text-white">
                          {offer.level}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="flex h-6 w-6 items-center justify-center border border-neutral-600 bg-[#161616] font-mono text-[10px] font-bold text-[#FACC15] shrink-0">
                            {mentor ? mentor.badgeCode : 'MN'}
                          </div>
                          <span className="font-mono text-xs font-bold uppercase text-neutral-200 truncate">
                            {offer.mentorName}
                          </span>
                          {isOwnOffer && (
                            <span className="inline-flex items-center gap-0.5 font-mono text-[11px] font-bold uppercase text-[#FACC15]">
                              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>YOU</span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 font-mono tabular-nums text-neutral-200 shrink-0">
                          <Star
                            className={`h-3.5 w-3.5 ${
                              offer.ratingCount > 0
                                ? 'fill-[#FACC15] text-[#FACC15]'
                                : 'text-neutral-600'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="font-bold">
                            {offer.ratingCount > 0 ? avgRating.toFixed(1) : 'NEW'}
                          </span>
                          {offer.ratingCount > 0 && (
                            <span className="text-neutral-500">({offer.ratingCount})</span>
                          )}
                        </div>
                      </div>

                      <h3 className="mt-3 font-display text-2xl font-bold uppercase leading-tight tracking-wide text-white">
                        {offer.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400 line-clamp-2">
                        {offer.description}
                      </p>

                      <div className="mt-3.5 flex items-center justify-between font-mono text-xs text-neutral-400">
                        <span className="tabular-nums">{offer.duration} MIN</span>
                        <span>
                          {isFullyBooked ? (
                            <strong className="border border-red-500/70 bg-red-950/60 px-2 py-0.5 font-bold uppercase text-red-400">
                              FULLY BOOKED
                            </strong>
                          ) : (
                            <span className="font-bold uppercase tabular-nums text-emerald-400">
                              {openSlots.length} OPEN {openSlots.length === 1 ? 'SLOT' : 'SLOTS'}
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Footer Slot Picker + Action */}
                  <div className="border-t border-neutral-800 bg-[#0A0A0A] px-5 py-4 space-y-3">
                    {!isFullyBooked ? (
                      <div>
                        <label htmlFor={`slot-select-${offer.id}`} className="sr-only">
                          Select time slot for {offer.title}
                        </label>
                        <select
                          id={`slot-select-${offer.id}`}
                          value={selectedSlotId}
                          onChange={(e) =>
                            setSelectedSlotByOffer((prev) => ({
                              ...prev,
                              [offer.id]: e.target.value,
                            }))
                          }
                          className="w-full border border-neutral-800 bg-[#121212] px-3 py-2 font-mono text-xs text-neutral-200 focus:border-[#FACC15] focus:outline-none"
                        >
                          {allSelectableSlots.map((slot) => (
                            <option key={slot.id} value={slot.id} className="bg-[#121212]">
                              {formatDateTime(slot.startTimeMs)} ({offer.duration}M)
                              {slot.isBooked ? ' [TAKEN]' : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="border border-red-500/40 bg-red-950/30 px-3 py-2 font-mono text-xs font-medium uppercase text-red-300">
                        0 OPEN SLOTS NEXT 7 DAYS
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums text-[#FACC15]">
                        <Coins className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {offer.creditCost}{' '}
                          <span className="text-xs font-normal uppercase text-neutral-400">
                            {offer.creditCost === 1 ? 'credit' : 'credits'}
                          </span>
                        </span>
                      </div>

                      {isFullyBooked ? (
                        <button
                          type="button"
                          onClick={() => onBookSlot(offer.id, '')}
                          className="inline-flex items-center gap-1.5 border border-red-500/70 bg-red-950/50 px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-red-300 transition-colors hover:bg-red-900/60 whitespace-nowrap"
                        >
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>FULLY BOOKED</span>
                        </button>
                      ) : isOwnOffer ? (
                        <button
                          type="button"
                          onClick={() => onBookSlot(offer.id, selectedSlotId)}
                          className="inline-flex items-center gap-1.5 border border-neutral-700 bg-[#141414] px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors hover:border-red-500 hover:text-red-300 whitespace-nowrap"
                        >
                          <span>Your Offer</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const booked = onBookSlot(offer.id, selectedSlotId);
                            if (booked) {
                              setSelectedSlotByOffer((prev) => {
                                const next = { ...prev };
                                delete next[offer.id];
                                return next;
                              });
                            }
                          }}
                          className="inline-flex items-center gap-1.5 border border-[#FACC15] bg-[#FACC15] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-yellow-300 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white"
                        >
                          <span>Book Session</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <p className="font-mono text-[11px] leading-snug text-neutral-500">
                      {isFullyBooked
                        ? '0 open slots · booking disabled until someone cancels'
                        : isOwnOffer
                          ? 'Rule check: you cannot book your own offer'
                          : activeBookedCount >= MAX_ACTIVE_BOOKINGS
                            ? `Limit reached (${activeBookedCount}/${MAX_ACTIVE_BOOKINGS} booked) · cancel one in My Sessions`
                            : balance < offer.creditCost
                              ? `Needs ${offer.creditCost} cr (you have ${balance} cr)`
                              : `1 learner per slot · deducts ${offer.creditCost} cr immediately`}
                    </p>
                  </div>
                </motion.article>
              </BlueprintCardReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
