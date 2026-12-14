import {
  Booking,
  LedgerEntry,
  Member,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
} from '../types/skillswap';

export const STORAGE_KEY = 'skillswap_platform_state_v3';
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const MAX_ACTIVE_BOOKINGS = 3;

export function sanitizeSkillSwapState(
  raw: unknown,
  createFallback: () => SkillSwapState
): SkillSwapState {
  try {
    if (!raw || typeof raw !== 'object') return createFallback();
    const candidate = raw as Partial<SkillSwapState>;
    if (
      candidate.version !== 3 ||
      !Array.isArray(candidate.members) ||
      candidate.members.length < 4 ||
      !Array.isArray(candidate.offers) ||
      !Array.isArray(candidate.bookings) ||
      !Array.isArray(candidate.ledger)
    ) {
      return createFallback();
    }

    const validMembers = candidate.members.every(
      (m) =>
        m &&
        typeof m.id === 'string' &&
        typeof m.name === 'string' &&
        typeof m.mentorLabel === 'string' &&
        typeof m.badgeCode === 'string' &&
        typeof m.startingCredits === 'number' &&
        Number.isFinite(m.startingCredits)
    );
    if (!validMembers) return createFallback();

    const validCategories: SkillCategory[] = ['Coding', 'Music', 'Design', 'Languages', 'Academics'];
    const validLevels: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

    const validOffers = candidate.offers.every(
      (o) =>
        o &&
        typeof o.id === 'string' &&
        typeof o.title === 'string' &&
        typeof o.mentorId === 'string' &&
        typeof o.mentorName === 'string' &&
        validCategories.includes(o.category) &&
        validLevels.includes(o.level) &&
        (o.duration === 30 || o.duration === 60) &&
        typeof o.creditCost === 'number' &&
        Number.isFinite(o.creditCost) &&
        typeof o.ratingSum === 'number' &&
        Number.isFinite(o.ratingSum) &&
        typeof o.ratingCount === 'number' &&
        Number.isFinite(o.ratingCount) &&
        Array.isArray(o.slots) &&
        o.slots.every(
          (s) =>
            s &&
            typeof s.id === 'string' &&
            typeof s.startTimeMs === 'number' &&
            Number.isFinite(s.startTimeMs) &&
            typeof s.isBooked === 'boolean'
        )
    );
    if (!validOffers) return createFallback();

    const validStatuses = new Set(['Booked', 'Completed', 'Cancelled']);
    const validBookings = candidate.bookings.every(
      (b) =>
        b &&
        typeof b.id === 'string' &&
        typeof b.offerId === 'string' &&
        typeof b.slotId === 'string' &&
        typeof b.learnerId === 'string' &&
        typeof b.mentorId === 'string' &&
        typeof b.startTimeMs === 'number' &&
        Number.isFinite(b.startTimeMs) &&
        (b.duration === 30 || b.duration === 60) &&
        typeof b.creditCost === 'number' &&
        Number.isFinite(b.creditCost) &&
        validStatuses.has(b.status)
    );
    if (!validBookings) return createFallback();

    const validLedgerTypes = new Set(['Booking', 'Refund', 'Earning']);
    const validLedger = candidate.ledger.every(
      (l) =>
        l &&
        typeof l.id === 'string' &&
        typeof l.memberId === 'string' &&
        typeof l.dateMs === 'number' &&
        Number.isFinite(l.dateMs) &&
        validLedgerTypes.has(l.type) &&
        typeof l.sessionId === 'string' &&
        typeof l.amount === 'number' &&
        Number.isFinite(l.amount)
    );
    if (!validLedger) return createFallback();

    const rawOffset = (candidate as Partial<SkillSwapState>).simulatedOffsetHours;
    const simulatedOffsetHours =
      typeof rawOffset === 'number' && Number.isFinite(rawOffset) && rawOffset >= 0
        ? Math.min(168, rawOffset)
        : candidate.isTimeSimulatedPlus2h
          ? 2
          : 0;

    const activeExists = candidate.members.some((m) => m.id === candidate.activeMemberId);
    return {
      version: 3,
      activeMemberId: activeExists
        ? (candidate.activeMemberId as string)
        : candidate.members[0].id,
      isTimeSimulatedPlus2h: simulatedOffsetHours > 0,
      simulatedOffsetHours,
      members: candidate.members,
      offers: candidate.offers,
      bookings: candidate.bookings,
      ledger: candidate.ledger,
    };
  } catch {
    return createFallback();
  }
}

export function getSimulatedOffsetMs(state: SkillSwapState): number {
  const hours =
    typeof state.simulatedOffsetHours === 'number' &&
    Number.isFinite(state.simulatedOffsetHours) &&
    state.simulatedOffsetHours >= 0
      ? state.simulatedOffsetHours
      : state.isTimeSimulatedPlus2h
        ? 2
        : 0;
  return hours * 60 * 60 * 1000;
}

export function getEffectiveNow(state: SkillSwapState, realNowMs: number = Date.now()): number {
  return realNowMs + getSimulatedOffsetMs(state);
}

export function advanceSimulatedClock(
  state: SkillSwapState,
  hoursToAdd: number = 2
): SkillSwapState {
  const currentHours =
    typeof state.simulatedOffsetHours === 'number' && Number.isFinite(state.simulatedOffsetHours)
      ? state.simulatedOffsetHours
      : state.isTimeSimulatedPlus2h
        ? 2
        : 0;
  const nextHours = Math.min(168, Math.max(0, currentHours + hoursToAdd));
  return {
    ...state,
    simulatedOffsetHours: nextHours,
    isTimeSimulatedPlus2h: nextHours > 0,
  };
}

export function resetSimulatedClock(state: SkillSwapState): SkillSwapState {
  return {
    ...state,
    simulatedOffsetHours: 0,
    isTimeSimulatedPlus2h: false,
  };
}

export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const member = state.members.find((m) => m.id === memberId);
  const starting = member ? member.startingCredits : 10;
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0);
  return starting + ledgerSum;
}

export function getOfferAverageRating(offer: SkillOffer): number {
  if (offer.ratingCount <= 0) return 0;
  return Number((offer.ratingSum / offer.ratingCount).toFixed(1));
}

export function getOpenSlotsForOffer(offer: SkillOffer, effectiveNowMs: number) {
  return offer.slots
    .filter((slot) => !slot.isBooked && slot.startTimeMs > effectiveNowMs)
    .sort((a, b) => a.startTimeMs - b.startTimeMs);
}

export function generateUniqueBookingId(existingBookings: Booking[]): string {
  const existingIds = new Set(existingBookings.map((b) => b.id));
  for (let i = 0; i < 100; i++) {
    const code = Math.floor(1000 + Math.random() * 9000);
    const id = `BK-${code}`;
    if (!existingIds.has(id)) return id;
  }
  return `BK-${Date.now().toString().slice(-4)}`;
}

export function formatDateTime(ms: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatTimeOnly(ms: number): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatRelativeTime(targetMs: number, nowMs: number): string {
  const diffMs = targetMs - nowMs;
  const absMins = Math.round(Math.abs(diffMs) / 60000);

  if (absMins < 1) return 'Now';

  const days = Math.floor(absMins / (60 * 24));
  const hours = Math.floor((absMins % (60 * 24)) / 60);
  const mins = absMins % 60;

  let span = '';
  if (days > 0) {
    span = `${days}d ${hours}h`;
  } else if (hours > 0) {
    span = mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  } else {
    span = `${mins}m`;
  }

  return diffMs >= 0 ? `In ${span}` : `${span} ago`;
}

export interface ActionResult {
  ok: boolean;
  nextState?: SkillSwapState;
  title: string;
  message: string;
}

export function bookSkillSlot(
  state: SkillSwapState,
  offerId: string,
  slotId: string,
  realNowMs: number = Date.now()
): ActionResult {
  const effectiveNow = getEffectiveNow(state, realNowMs);
  const learner = state.members.find((m) => m.id === state.activeMemberId);
  if (!learner) {
    return { ok: false, title: 'Booking Failed', message: 'Active member not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, title: 'Booking Failed', message: 'Skill offer no longer exists.' };
  }

  // Rule (e): Block booking own offer
  if (offer.mentorId === learner.id) {
    return {
      ok: false,
      title: 'Cannot Book Own Offer',
      message: 'You cannot book a session on your own skill offer.',
    };
  }

  // Rule: Open slots check
  const openSlots = getOpenSlotsForOffer(offer, effectiveNow);
  if (offer.slots.length === 0 || (openSlots.length === 0 && !slotId)) {
    return {
      ok: false,
      title: 'Fully Booked',
      message: `"${offer.title}" currently has 0 open slots available.`,
    };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return {
      ok: false,
      title: 'Invalid Slot',
      message: 'Please select a valid open time slot.',
    };
  }

  // Rule (b): Slot already taken or in the past
  if (slot.isBooked) {
    return {
      ok: false,
      title: 'Slot Already Taken',
      message: 'This time slot has already been booked by another learner.',
    };
  }

  if (slot.startTimeMs <= effectiveNow) {
    return {
      ok: false,
      title: 'Slot In The Past',
      message: 'You cannot book a time slot that has already started or passed.',
    };
  }

  // Rule (c): Learner already has 3 active "Booked" sessions
  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learner.id && b.status === 'Booked'
  );
  if (activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      title: 'Active Booking Limit Reached',
      message: `You already have ${MAX_ACTIVE_BOOKINGS} active "Booked" sessions. Complete or cancel one before booking another.`,
    };
  }

  // Rule (d): Learner already has an overlapping session at that time
  const newStart = slot.startTimeMs;
  const newEnd = newStart + offer.duration * 60000;
  const overlapping = activeLearnerBookings.find((b) => {
    const existingStart = b.startTimeMs;
    const existingEnd = existingStart + b.duration * 60000;
    return newStart < existingEnd && existingStart < newEnd;
  });

  if (overlapping) {
    return {
      ok: false,
      title: 'Schedule Overlap Detected',
      message: `This slot overlaps with your existing session ${overlapping.id} ("${overlapping.skillTitle}" at ${formatDateTime(overlapping.startTimeMs)}).`,
    };
  }

  // Rule (a): Insufficient credits
  const balance = getMemberBalance(state, learner.id);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      title: 'Insufficient Credits',
      message: `This session costs ${offer.creditCost} credit${offer.creditCost > 1 ? 's' : ''}, but your balance is ${balance}.`,
    };
  }

  // Execute booking
  const bookingId = generateUniqueBookingId(state.bookings);
  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    skillTitle: offer.title,
    category: offer.category,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    learnerId: learner.id,
    learnerName: learner.name,
    startTimeMs: slot.startTimeMs,
    duration: offer.duration,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAtMs: effectiveNow,
  };

  const newLedgerEntry: LedgerEntry = {
    id: `ldg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    memberId: learner.id,
    dateMs: effectiveNow,
    type: 'Booking',
    sessionId: bookingId,
    description: `Booked ${offer.title} with ${offer.mentorName}`,
    amount: -offer.creditCost,
  };

  const nextOffers = state.offers.map((o) =>
    o.id === offer.id
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === slot.id ? { ...s, isBooked: true, bookingId } : s
          ),
        }
      : o
  );

  return {
    ok: true,
    nextState: {
      ...state,
      offers: nextOffers,
      bookings: [newBooking, ...state.bookings],
      ledger: [newLedgerEntry, ...state.ledger],
    },
    title: 'Session Booked',
    message: `Booking ${bookingId} confirmed for ${formatDateTime(slot.startTimeMs)}. ${offer.creditCost} credit${offer.creditCost > 1 ? 's' : ''} deducted.`,
  };
}

export function cancelLearnerBooking(
  state: SkillSwapState,
  bookingId: string,
  realNowMs: number = Date.now()
): ActionResult {
  const effectiveNow = getEffectiveNow(state, realNowMs);
  const booking = state.bookings.find((b) => b.id === bookingId);

  if (!booking) {
    return { ok: false, title: 'Cancellation Failed', message: 'Booking not found.' };
  }
  if (booking.learnerId !== state.activeMemberId) {
    return { ok: false, title: 'Unauthorized', message: 'Only the learner can cancel this booking.' };
  }
  if (booking.status !== 'Booked') {
    return {
      ok: false,
      title: 'Cannot Cancel Session',
      message: `Only sessions with status "Booked" can be cancelled (current status: ${booking.status}).`,
    };
  }

  const timeUntilStartMs = booking.startTimeMs - effectiveNow;
  const isFullRefund = timeUntilStartMs >= TWO_HOURS_MS;
  const refundAmount = isFullRefund ? booking.creditCost : Math.floor(booking.creditCost / 2);

  const refundEntry: LedgerEntry = {
    id: `ldg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    memberId: booking.learnerId,
    dateMs: effectiveNow,
    type: 'Refund',
    sessionId: booking.id,
    description: isFullRefund
      ? `100% refund for cancelled ${booking.skillTitle} (>= 2h notice)`
      : `50% refund for late cancellation of ${booking.skillTitle} (< 2h notice)`,
    amount: refundAmount,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? { ...b, status: 'Cancelled' as const } : b
  );

  const nextOffers = state.offers.map((o) =>
    o.id === booking.offerId
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === booking.slotId ? { ...s, isBooked: false, bookingId: undefined } : s
          ),
        }
      : o
  );

  return {
    ok: true,
    nextState: {
      ...state,
      offers: nextOffers,
      bookings: nextBookings,
      ledger: [refundEntry, ...state.ledger],
    },
    title: 'Booking Cancelled',
    message: `${booking.id} cancelled. ${refundAmount} credit${refundAmount === 1 ? '' : 's'} refunded (${isFullRefund ? '100%' : '50% rounded down'}) and slot re-opened.`,
  };
}

export function rateCompletedBooking(
  state: SkillSwapState,
  bookingId: string,
  stars: number
): ActionResult {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, title: 'Rating Failed', message: 'Booking not found.' };
  }
  if (booking.learnerId !== state.activeMemberId) {
    return { ok: false, title: 'Unauthorized', message: 'Only the learner can rate this session.' };
  }
  if (booking.status !== 'Completed') {
    return {
      ok: false,
      title: 'Session Not Completed',
      message: 'You can only rate a session after it is marked Completed.',
    };
  }
  if (booking.ratingGiven !== undefined) {
    return {
      ok: false,
      title: 'Already Rated',
      message: `You already rated this session ${booking.ratingGiven}/5 stars.`,
    };
  }
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return {
      ok: false,
      title: 'Invalid Rating',
      message: 'Please select a star rating between 1 and 5.',
    };
  }

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? { ...b, ratingGiven: stars } : b
  );

  const nextOffers = state.offers.map((o) =>
    o.id === booking.offerId
      ? { ...o, ratingSum: o.ratingSum + stars, ratingCount: o.ratingCount + 1 }
      : o
  );

  const updatedOffer = nextOffers.find((o) => o.id === booking.offerId);
  const newAvg = updatedOffer ? getOfferAverageRating(updatedOffer) : stars;

  return {
    ok: true,
    nextState: {
      ...state,
      offers: nextOffers,
      bookings: nextBookings,
    },
    title: 'Rating Submitted',
    message: `Rated "${booking.skillTitle}" ${stars}/5 stars. Offer average is now ${newAvg}/5.`,
  };
}

export function completeMentorBooking(
  state: SkillSwapState,
  bookingId: string,
  realNowMs: number = Date.now()
): ActionResult {
  const effectiveNow = getEffectiveNow(state, realNowMs);
  const booking = state.bookings.find((b) => b.id === bookingId);

  if (!booking) {
    return { ok: false, title: 'Completion Failed', message: 'Booking not found.' };
  }
  if (booking.mentorId !== state.activeMemberId) {
    return { ok: false, title: 'Unauthorized', message: 'Only the mentor can complete this session.' };
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      title: 'Session Cancelled',
      message: 'A cancelled session can never be marked as Completed.',
    };
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      title: 'Already Completed',
      message: `Session ${booking.id} is already marked Completed.`,
    };
  }
  if (effectiveNow < booking.startTimeMs) {
    return {
      ok: false,
      title: 'Too Early to Complete',
      message: `Session ${booking.id} starts at ${formatDateTime(booking.startTimeMs)}. You can mark it Completed only after its start time has passed.`,
    };
  }

  const earningEntry: LedgerEntry = {
    id: `ldg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    memberId: booking.mentorId,
    dateMs: effectiveNow,
    type: 'Earning',
    sessionId: booking.id,
    description: `Earned from teaching ${booking.skillTitle} to ${booking.learnerName}`,
    amount: booking.creditCost,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? { ...b, status: 'Completed' as const } : b
  );

  return {
    ok: true,
    nextState: {
      ...state,
      bookings: nextBookings,
      ledger: [earningEntry, ...state.ledger],
    },
    title: 'Session Marked Completed',
    message: `${booking.id} completed! +${booking.creditCost} credit${booking.creditCost > 1 ? 's' : ''} added to your wallet.`,
  };
}

export interface CreateOfferInput {
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  slotTimestampsMs: number[];
}

export function createMentorOffer(
  state: SkillSwapState,
  input: CreateOfferInput,
  realNowMs: number = Date.now()
): ActionResult {
  const effectiveNow = getEffectiveNow(state, realNowMs);
  const mentor = state.members.find((m) => m.id === state.activeMemberId);

  if (!mentor) {
    return { ok: false, title: 'Offer Creation Failed', message: 'Active member not found.' };
  }

  const trimmedTitle = input.title.trim();
  if (trimmedTitle.length < 3) {
    return {
      ok: false,
      title: 'Invalid Skill Title',
      message: 'Please enter a descriptive skill title (at least 3 characters).',
    };
  }

  const validCategories: SkillCategory[] = ['Coding', 'Music', 'Design', 'Languages', 'Academics'];
  if (!validCategories.includes(input.category)) {
    return { ok: false, title: 'Invalid Category', message: 'Please select a valid category.' };
  }

  const validLevels: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
  if (!validLevels.includes(input.level)) {
    return { ok: false, title: 'Invalid Level', message: 'Please select a valid skill level.' };
  }

  if (input.duration !== 30 && input.duration !== 60) {
    return { ok: false, title: 'Invalid Duration', message: 'Duration must be 30 or 60 minutes.' };
  }

  if (!Number.isInteger(input.creditCost) || input.creditCost < 1 || input.creditCost > 5) {
    return {
      ok: false,
      title: 'Invalid Credit Cost',
      message: 'Credit cost must be a whole number between 1 and 5.',
    };
  }

  if (!input.slotTimestampsMs || input.slotTimestampsMs.length === 0) {
    return {
      ok: false,
      title: 'Missing Time Slot',
      message: 'Add at least 1 future time slot for learners to book.',
    };
  }

  const uniqueSorted = Array.from(new Set(input.slotTimestampsMs)).sort((a, b) => a - b);
  const invalidPastSlot = uniqueSorted.find((ts) => Number.isNaN(ts) || ts <= effectiveNow);
  if (invalidPastSlot !== undefined) {
    return {
      ok: false,
      title: 'Invalid Time Slot',
      message: 'All time slots must be valid dates in the future.',
    };
  }

  const newOfferId = `offer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const newOffer: SkillOffer = {
    id: newOfferId,
    title: trimmedTitle,
    description:
      input.description.trim() ||
      `Peer mentoring session on ${trimmedTitle} led by ${mentor.mentorLabel}.`,
    mentorId: mentor.id,
    mentorName: mentor.mentorLabel,
    category: input.category,
    level: input.level,
    duration: input.duration,
    creditCost: input.creditCost,
    ratingSum: 0,
    ratingCount: 0,
    slots: uniqueSorted.map((ts, idx) => ({
      id: `slot-${newOfferId}-${idx + 1}`,
      startTimeMs: ts,
      isBooked: false,
    })),
  };

  return {
    ok: true,
    nextState: {
      ...state,
      offers: [newOffer, ...state.offers],
    },
    title: 'Skill Offer Published',
    message: `"${trimmedTitle}" is now live in the Marketplace with ${newOffer.slots.length} open slot${newOffer.slots.length > 1 ? 's' : ''}.`,
  };
}

export function getMemberById(members: Member[], id: string): Member | undefined {
  return members.find((m) => m.id === id);
}
