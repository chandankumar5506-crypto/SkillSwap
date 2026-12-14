import { useMemo, useState } from 'react';
import {
  Ban,
  CalendarClock,
  CheckCircle2,
  Coins,
  Star,
  XCircle,
} from 'lucide-react';
import { Booking, Member } from '../types/skillswap';
import {
  formatDateTime,
  formatRelativeTime,
  getMemberById,
  TWO_HOURS_MS,
} from '../utils/skillswapLogic';
import { BlueprintReveal } from './portfolio/BlueprintReveal';

interface SessionsViewProps {
  bookings: Booking[];
  members: Member[];
  activeMember: Member;
  effectiveNowMs: number;
  onCancelBooking: (bookingId: string) => void;
  onRateBooking: (bookingId: string, stars: number) => void;
  onNavigateMarketplace: () => void;
}

export function SessionsView({
  bookings,
  members,
  activeMember,
  effectiveNowMs,
  onCancelBooking,
  onRateBooking,
  onNavigateMarketplace,
}: SessionsViewProps) {
  const [draftStars, setDraftStars] = useState<Record<string, number>>({});
  const [hoverStars, setHoverStars] = useState<Record<string, number>>({});

  const myBookings = useMemo(() => {
    const order: Record<string, number> = { Booked: 0, Completed: 1, Cancelled: 2 };
    return bookings
      .filter((b) => b.learnerId === activeMember.id)
      .sort((a, b) => {
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        return a.startTimeMs - b.startTimeMs;
      });
  }, [bookings, activeMember.id]);

  const counts = useMemo(() => {
    return {
      booked: myBookings.filter((b) => b.status === 'Booked').length,
      completed: myBookings.filter((b) => b.status === 'Completed').length,
      cancelled: myBookings.filter((b) => b.status === 'Cancelled').length,
    };
  }, [myBookings]);

  return (
    <BlueprintReveal immediate>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 border-b border-neutral-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
              MY <span className="text-[#FACC15]">SESSIONS</span>
            </h1>
            <p className="mt-1 text-sm text-neutral-400">
              Learner bookings for <strong className="text-white">{activeMember.name}</strong>.
              Cancel &ge;2h early for 100% refund, or &lt;2h for 50% rounded down.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono text-xs tabular-nums text-neutral-400">
            <span>
              BOOKED: <strong className="text-[#FACC15]">{counts.booked}/3</strong>
            </span>
            <span aria-hidden="true">/</span>
            <span>
              COMPLETED: <strong className="text-emerald-400">{counts.completed}</strong>
            </span>
            <span aria-hidden="true">/</span>
            <span>
              CANCELLED: <strong className="text-red-400">{counts.cancelled}</strong>
            </span>
          </div>
        </div>

        {/* Bookings List */}
        {myBookings.length === 0 ? (
          <div className="border border-neutral-800 bg-[#0D0D0D]/90 p-12 text-center">
            <p className="font-display text-2xl font-bold uppercase text-white">
              NO BOOKED SESSIONS YET
            </p>
            <p className="mt-1 text-sm text-neutral-400">
              Explore the Marketplace to reserve an open slot with a peer mentor.
            </p>
            <button
              type="button"
              onClick={onNavigateMarketplace}
              className="mt-4 bg-[#FACC15] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-yellow-300"
            >
              Browse Marketplace
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {myBookings.map((booking) => {
              const mentor = getMemberById(members, booking.mentorId);
              const timeUntilStartMs = booking.startTimeMs - effectiveNowMs;
              const isFullRefund = timeUntilStartMs >= TWO_HOURS_MS;
              const refundPreview = isFullRefund
                ? booking.creditCost
                : Math.floor(booking.creditCost / 2);

              const selectedStar = draftStars[booking.id] ?? 0;
              const hoveredStar = hoverStars[booking.id] ?? 0;
              const activeDisplayStar = hoveredStar || selectedStar;

              return (
                <div
                  key={booking.id}
                  className="flex flex-col gap-4 border border-neutral-800 bg-[#0D0D0D]/90 p-5 transition-colors hover:border-neutral-600 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-neutral-400">
                      <span className="border border-neutral-700 bg-[#141414] px-2 py-0.5 font-bold text-[#FACC15]">
                        {booking.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="uppercase">{booking.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{booking.duration} MIN</span>
                      <span aria-hidden="true">·</span>
                      {booking.status === 'Booked' && (
                        <span className="inline-flex items-center gap-1 font-bold uppercase text-[#FACC15]">
                          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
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
                    </div>

                    <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                      {booking.skillTitle}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-400">
                      <div className="flex items-center gap-2">
                        {mentor && (
                          <span className="flex h-6 w-6 items-center justify-center border border-neutral-600 bg-[#161616] font-mono text-[10px] font-bold text-[#FACC15] shrink-0">
                            {mentor.badgeCode}
                          </span>
                        )}
                        <span>
                          Mentor Label: <strong className="text-white">{booking.mentorName}</strong>
                        </span>
                      </div>

                      <div className="font-mono text-xs tabular-nums text-neutral-300">
                        <span>{formatDateTime(booking.startTimeMs)}</span>
                        <span className="ml-1.5 text-neutral-500">
                          ({formatRelativeTime(booking.startTimeMs, effectiveNowMs)})
                        </span>
                      </div>

                      <div className="flex items-center gap-1 font-mono text-xs font-bold tabular-nums text-[#FACC15]">
                        <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {booking.creditCost}{' '}
                          {booking.creditCost === 1 ? 'CREDIT' : 'CREDITS'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Zone */}
                  <div className="flex flex-col items-start gap-2 border-t border-neutral-800 pt-3 lg:items-end lg:border-t-0 lg:pt-0 shrink-0">
                    {booking.status === 'Booked' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onCancelBooking(booking.id)}
                          className="inline-flex items-center gap-1.5 border border-red-500/80 bg-red-950/50 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-red-300 transition-colors hover:bg-red-600 hover:text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-red-500"
                        >
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Cancel Booking</span>
                        </button>
                        <p className="font-mono text-xs tabular-nums text-neutral-400">
                          {isFullRefund
                            ? `2-hr rule (>=2h left): 100% refund (+${refundPreview} cr) & frees slot`
                            : `2-hr rule (<2h left): 50% refund (+${refundPreview} cr, rounded down) & frees slot`}
                        </p>
                      </>
                    )}

                    {booking.status === 'Completed' && booking.ratingGiven === undefined && (
                      <div className="flex flex-col items-start gap-2 lg:items-end">
                        <div className="flex items-center gap-2">
                          <div
                            className="flex items-center gap-1"
                            onMouseLeave={() =>
                              setHoverStars((prev) => ({ ...prev, [booking.id]: 0 }))
                            }
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                aria-label={`Rate ${star} stars`}
                                onMouseEnter={() =>
                                  setHoverStars((prev) => ({ ...prev, [booking.id]: star }))
                                }
                                onClick={() =>
                                  setDraftStars((prev) => ({ ...prev, [booking.id]: star }))
                                }
                                className="p-1 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#FACC15]"
                              >
                                <Star
                                  className={`h-5 w-5 ${
                                    star <= activeDisplayStar
                                      ? 'fill-[#FACC15] text-[#FACC15]'
                                      : 'text-neutral-600'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRateBooking(booking.id, selectedStar)}
                            className="bg-[#FACC15] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-yellow-300 whitespace-nowrap"
                          >
                            Submit Rating
                          </button>
                        </div>
                        <p className="font-mono text-xs text-neutral-400">
                          {selectedStar === 0
                            ? 'Click 1–5 stars, then submit (one-time rating updates offer avg)'
                            : `Ready to submit ${selectedStar}/5 stars (one-time rating)`}
                        </p>
                      </div>
                    )}

                    {booking.status === 'Completed' && booking.ratingGiven !== undefined && (
                      <div className="flex items-center gap-2 border border-emerald-500/60 bg-emerald-950/40 px-3.5 py-2">
                        <div
                          className="flex items-center gap-0.5"
                          aria-label={`Rated ${booking.ratingGiven} out of 5 stars`}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-4 w-4 ${
                                star <= booking.ratingGiven!
                                  ? 'fill-[#FACC15] text-[#FACC15]'
                                  : 'text-neutral-700'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="font-mono text-xs font-bold tabular-nums text-emerald-300">
                          RATED {booking.ratingGiven}/5
                        </span>
                      </div>
                    )}

                    {booking.status === 'Cancelled' && (
                      <span className="font-mono text-xs uppercase text-neutral-500">
                        Cancelled · Slot re-opened
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </BlueprintReveal>
  );
}
