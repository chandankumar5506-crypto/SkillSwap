import React, { useMemo, useState } from 'react';
import {
  Ban,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import {
  Booking,
  Member,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
} from '../types/skillswap';
import {
  CreateOfferInput,
  formatDateTime,
  formatRelativeTime,
  getMemberById,
  getOfferAverageRating,
  getOpenSlotsForOffer,
} from '../utils/skillswapLogic';
import { BlueprintReveal } from './portfolio/BlueprintReveal';

interface MentorDeskViewProps {
  offers: SkillOffer[];
  bookings: Booking[];
  members: Member[];
  activeMember: Member;
  effectiveNowMs: number;
  onCreateOffer: (input: CreateOfferInput) => boolean;
  onCompleteBooking: (bookingId: string) => void;
}

function toDatetimeLocalValue(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function MentorDeskView({
  offers,
  bookings,
  members,
  activeMember,
  effectiveNowMs,
  onCreateOffer,
  onCompleteBooking,
}: MentorDeskViewProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Coding');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCostInput, setCreditCostInput] = useState<string>('3');
  const [slotInputValue, setSlotInputValue] = useState<string>(() =>
    toDatetimeLocalValue(effectiveNowMs + 24 * 60 * 60 * 1000)
  );
  const [slotTimestamps, setSlotTimestamps] = useState<number[]>([]);
  const [slotInlineError, setSlotInlineError] = useState<string>('');

  const myOffers = useMemo(
    () => offers.filter((o) => o.mentorId === activeMember.id),
    [offers, activeMember.id]
  );

  // Sorted strictly by start time ascending
  const mentorBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.mentorId === activeMember.id)
        .sort((a, b) => a.startTimeMs - b.startTimeMs),
    [bookings, activeMember.id]
  );

  const handleAddSlotFromInput = () => {
    setSlotInlineError('');
    if (!slotInputValue) {
      setSlotInlineError('Please choose a date and time first.');
      return;
    }
    const parsedMs = new Date(slotInputValue).getTime();
    if (Number.isNaN(parsedMs)) {
      setSlotInlineError('Invalid date/time format.');
      return;
    }
    if (parsedMs <= effectiveNowMs) {
      setSlotInlineError('Slot must be in the future relative to the current clock.');
      return;
    }
    if (slotTimestamps.includes(parsedMs)) {
      setSlotInlineError('This time slot is already added.');
      return;
    }
    setSlotTimestamps((prev) => [...prev, parsedMs].sort((a, b) => a - b));
  };

  const handleQuickAddSlot = (offsetHours: number) => {
    setSlotInlineError('');
    const candidateMs = Math.floor((effectiveNowMs + offsetHours * 3600 * 1000) / 60000) * 60000;
    if (slotTimestamps.includes(candidateMs)) {
      setSlotInlineError('That preset slot is already in your list.');
      return;
    }
    setSlotTimestamps((prev) => [...prev, candidateMs].sort((a, b) => a - b));
  };

  const handleRemoveSlot = (ts: number) => {
    setSlotTimestamps((prev) => prev.filter((item) => item !== ts));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCost =
      creditCostInput.trim() === '' ? Number.NaN : Number(creditCostInput.trim());
    const success = onCreateOffer({
      title,
      description,
      category,
      level,
      duration,
      creditCost: parsedCost,
      slotTimestampsMs: slotTimestamps,
    });
    if (success) {
      setTitle('');
      setDescription('');
      setCreditCostInput('3');
      setSlotTimestamps([]);
      setSlotInlineError('');
    }
  };

  return (
    <BlueprintReveal immediate>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2 border-b border-neutral-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
              MENTOR <span className="text-[#FACC15]">DESK</span>
            </h1>
            <p className="mt-1 text-sm text-neutral-400">
              Publish skill offers and mark completed sessions for{' '}
              <strong className="text-white">{activeMember.name}</strong> to earn credits.
            </p>
          </div>
          <div className="font-mono text-xs tabular-nums text-neutral-400">
            {myOffers.length} PUBLISHED {myOffers.length === 1 ? 'OFFER' : 'OFFERS'} ·{' '}
            <strong className="text-[#FACC15]">
              {mentorBookings.filter((b) => b.status === 'Booked').length} AWAITING COMPLETION
            </strong>
          </div>
        </div>

        {/* 2-Column Workspace */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left: Create Offer Form */}
          <section className="lg:col-span-5 border border-neutral-800 bg-[#0D0D0D]/90 p-6">
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
              CREATE SKILL OFFER
            </h2>
            <p className="mt-0.5 font-mono text-xs text-neutral-400">
              Requires title, cost (1–5), and at least 1 future time slot.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="offer-title"
                  className="block font-mono text-xs font-bold uppercase tracking-wider text-neutral-300"
                >
                  Skill Title
                </label>
                <input
                  id="offer-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., TypeScript Generics Deep Dive"
                  className="mt-1 w-full border border-neutral-800 bg-[#070707] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:border-[#FACC15] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="offer-desc"
                  className="block font-mono text-xs font-bold uppercase tracking-wider text-neutral-300"
                >
                  Session Description (Optional)
                </label>
                <textarea
                  id="offer-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What learners will practice or build..."
                  className="mt-1 w-full border border-neutral-800 bg-[#070707] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:border-[#FACC15] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-category"
                    className="block font-mono text-xs font-bold uppercase tracking-wider text-neutral-300"
                  >
                    Category
                  </label>
                  <select
                    id="offer-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SkillCategory)}
                    className="mt-1 w-full border border-neutral-800 bg-[#070707] px-3.5 py-2.5 text-sm text-white focus:border-[#FACC15] focus:outline-none"
                  >
                    <option value="Coding">Coding</option>
                    <option value="Music">Music</option>
                    <option value="Design">Design</option>
                    <option value="Languages">Languages</option>
                    <option value="Academics">Academics</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="offer-level"
                    className="block font-mono text-xs font-bold uppercase tracking-wider text-neutral-300"
                  >
                    Level
                  </label>
                  <select
                    id="offer-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as SkillLevel)}
                    className="mt-1 w-full border border-neutral-800 bg-[#070707] px-3.5 py-2.5 text-sm text-white focus:border-[#FACC15] focus:outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="block font-mono text-xs font-bold uppercase tracking-wider text-neutral-300">
                    Duration
                  </span>
                  <div className="mt-1 grid grid-cols-2 gap-1 border border-neutral-800 bg-[#070707] p-1">
                    {([30, 60] as const).map((dur) => (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => setDuration(dur)}
                        className={`py-1.5 font-mono text-xs font-bold uppercase tabular-nums transition-colors ${
                          duration === dur
                            ? 'bg-[#FACC15] text-black'
                            : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        {dur} min
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="offer-cost"
                    className="block font-mono text-xs font-bold uppercase tracking-wider text-neutral-300"
                  >
                    Credit Cost (1–5)
                  </label>
                  <input
                    id="offer-cost"
                    type="number"
                    min={1}
                    max={5}
                    value={creditCostInput}
                    onChange={(e) => setCreditCostInput(e.target.value)}
                    className="mt-1 w-full border border-neutral-800 bg-[#070707] px-3.5 py-2 font-mono text-sm font-bold tabular-nums text-[#FACC15] focus:border-[#FACC15] focus:outline-none"
                  />
                </div>
              </div>

              {/* Future Time Slots Builder */}
              <div className="border-t border-neutral-800 pt-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="slot-datetime"
                    className="font-mono text-xs font-bold uppercase tracking-wider text-neutral-300"
                  >
                    Future Time Slots ({slotTimestamps.length})
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleQuickAddSlot(3)}
                      className="border border-neutral-700 bg-[#141414] px-2.5 py-1 font-mono text-[11px] font-bold text-neutral-200 hover:border-[#FACC15] hover:text-[#FACC15]"
                    >
                      +3H
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAddSlot(24)}
                      className="border border-neutral-700 bg-[#141414] px-2.5 py-1 font-mono text-[11px] font-bold text-neutral-200 hover:border-[#FACC15] hover:text-[#FACC15]"
                    >
                      +1D
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAddSlot(48)}
                      className="border border-neutral-700 bg-[#141414] px-2.5 py-1 font-mono text-[11px] font-bold text-neutral-200 hover:border-[#FACC15] hover:text-[#FACC15]"
                    >
                      +2D
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id="slot-datetime"
                    type="datetime-local"
                    value={slotInputValue}
                    onChange={(e) => setSlotInputValue(e.target.value)}
                    className="min-w-0 flex-1 border border-neutral-800 bg-[#070707] px-3 py-2 font-mono text-xs text-white focus:border-[#FACC15] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSlotFromInput}
                    className="inline-flex items-center gap-1 border border-neutral-700 bg-[#141414] px-3.5 py-2 font-mono text-xs font-bold uppercase text-white hover:border-[#FACC15] hover:text-[#FACC15] whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Slot</span>
                  </button>
                </div>

                {slotInlineError && (
                  <p className="font-mono text-xs font-medium text-red-400">{slotInlineError}</p>
                )}

                {slotTimestamps.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {slotTimestamps.map((ts) => (
                      <li
                        key={ts}
                        className="flex items-center justify-between border border-neutral-800 bg-[#070707] px-3.5 py-2 text-xs"
                      >
                        <span className="font-mono tabular-nums text-neutral-200">
                          {formatDateTime(ts)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(ts)}
                          aria-label={`Remove slot ${formatDateTime(ts)}`}
                          className="p-1 text-neutral-500 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-2">
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 bg-[#FACC15] px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-yellow-300 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Publish Skill Offer</span>
                </button>
                <p className="font-mono text-[11px] text-neutral-500">
                  Tip: Use +3H / +1D / +2D above to quickly add a valid future slot.
                </p>
              </div>
            </form>
          </section>

          {/* Right: Mentor Bookings & Published Offers */}
          <div className="lg:col-span-7 space-y-6">
            <section className="overflow-hidden border border-neutral-800 bg-[#0D0D0D]/90">
              <div className="border-b border-neutral-800 px-5 py-4">
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                  BOOKINGS ON YOUR OFFERS
                </h2>
                <p className="mt-0.5 font-mono text-xs text-neutral-400">
                  Sorted by start time. Mark Completed only after start time passes.
                </p>
              </div>

              {mentorBookings.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="font-display text-lg font-bold uppercase text-white">
                    NO BOOKINGS RECEIVED YET
                  </p>
                  <p className="mt-1 text-xs text-neutral-400">
                    When learners book slots on your offers, they appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-neutral-800">
                  {mentorBookings.map((booking) => {
                    const learner = getMemberById(members, booking.learnerId);
                    const hasStarted = effectiveNowMs >= booking.startTimeMs;
                    const canComplete = booking.status === 'Booked' && hasStarted;

                    return (
                      <div
                        key={booking.id}
                        className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-neutral-400">
                            <span className="border border-neutral-700 bg-[#141414] px-2 py-0.5 font-bold text-[#FACC15]">
                              {booking.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            {booking.status === 'Booked' && (
                              <span className="inline-flex items-center gap-1 font-bold uppercase text-[#FACC15]">
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                Booked
                              </span>
                            )}
                            {booking.status === 'Completed' && (
                              <span className="inline-flex items-center gap-1 font-bold uppercase text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Completed
                              </span>
                            )}
                            {booking.status === 'Cancelled' && (
                              <span className="inline-flex items-center gap-1 font-bold uppercase text-red-400">
                                <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                                Cancelled
                              </span>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="font-bold tabular-nums text-white">
                              {booking.creditCost}{' '}
                              {booking.creditCost === 1 ? 'CREDIT' : 'CREDITS'}
                            </span>
                          </div>

                          <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                            {booking.skillTitle}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-400">
                            <div className="flex items-center gap-1.5">
                              {learner && (
                                <span className="flex h-5 w-5 items-center justify-center border border-neutral-600 bg-[#161616] font-mono text-[10px] font-bold text-[#FACC15] shrink-0">
                                  {learner.badgeCode}
                                </span>
                              )}
                              <span>
                                Learner:{' '}
                                <strong className="text-white">{booking.learnerName}</strong>
                              </span>
                            </div>
                            <span className="font-mono tabular-nums text-neutral-300">
                              {formatDateTime(booking.startTimeMs)}{' '}
                              <span
                                className={
                                  hasStarted && booking.status === 'Booked'
                                    ? 'font-bold text-emerald-400'
                                    : 'text-neutral-500'
                                }
                              >
                                ({formatRelativeTime(booking.startTimeMs, effectiveNowMs)})
                              </span>
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
                          {booking.status === 'Booked' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onCompleteBooking(booking.id)}
                                className={`inline-flex items-center gap-1.5 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap focus-visible:outline-2 ${
                                  canComplete
                                    ? 'bg-emerald-500 text-black hover:bg-emerald-400 focus-visible:outline-emerald-400'
                                    : 'border border-neutral-700 bg-[#141414] text-neutral-400 hover:border-red-500/70 hover:text-red-300 focus-visible:outline-neutral-500'
                                }`}
                              >
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                <span>Mark Completed</span>
                              </button>
                              <span className="font-mono text-[11px] text-neutral-400">
                                {canComplete
                                  ? `Start passed! Click to earn +${booking.creditCost} cr`
                                  : 'Start-time rule: locked until start passes (try +2 Hours)'}
                              </span>
                            </>
                          )}

                          {booking.status === 'Completed' && (
                            <span className="inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums text-emerald-400">
                              <Coins className="h-3.5 w-3.5" aria-hidden="true" />+
                              {booking.creditCost} EARNED
                            </span>
                          )}

                          {booking.status === 'Cancelled' && (
                            <span className="font-mono text-xs text-neutral-500">
                              Cancelled (no payout)
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="overflow-hidden border border-neutral-800 bg-[#0D0D0D]/90">
              <div className="border-b border-neutral-800 px-5 py-4">
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                  YOUR PUBLISHED OFFERS
                </h2>
              </div>
              <div className="divide-y divide-neutral-800">
                {myOffers.map((offer) => {
                  const openCount = getOpenSlotsForOffer(offer, effectiveNowMs).length;
                  const avg = getOfferAverageRating(offer);
                  return (
                    <div
                      key={offer.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-lg font-bold uppercase tracking-wide text-white truncate">
                          {offer.title}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-neutral-400">
                          {offer.category} · {offer.level} ·{' '}
                          <span className="tabular-nums">{offer.duration} min</span> ·{' '}
                          <span className="tabular-nums text-[#FACC15]">{offer.creditCost} cr</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-4 font-mono text-xs shrink-0">
                        <span className="flex items-center gap-1 tabular-nums text-neutral-300">
                          <Star
                            className="h-3.5 w-3.5 fill-[#FACC15] text-[#FACC15]"
                            aria-hidden="true"
                          />
                          {offer.ratingCount > 0 ? `${avg.toFixed(1)} (${offer.ratingCount})` : 'NEW'}
                        </span>
                        <span
                          className={`font-bold uppercase tabular-nums ${
                            openCount === 0 ? 'text-red-400' : 'text-emerald-400'
                          }`}
                        >
                          {openCount === 0 ? 'FULLY BOOKED' : `${openCount} OPEN`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </BlueprintReveal>
  );
}
