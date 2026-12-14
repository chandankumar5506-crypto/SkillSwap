import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedState } from '../data/seedData';
import {
  advanceSimulatedClock,
  bookSkillSlot,
  cancelLearnerBooking,
  completeMentorBooking,
  createMentorOffer,
  getEffectiveNow,
  getMemberBalance,
  getOfferAverageRating,
  rateCompletedBooking,
  resetSimulatedClock,
  sanitizeSkillSwapState,
  TWO_HOURS_MS,
} from './skillswapLogic';

const BASE_NOW = 1_797_240_000_000; // deterministic epoch ms

test('seed state initializes 4 players, 12 offers, and reconciles ledger balances from 10 credits', () => {
  const state = createSeedState(BASE_NOW);
  assert.equal(state.members.length, 4);
  assert.equal(state.offers.length, 12);
  assert.equal(getMemberBalance(state, 'player-1'), 5); // 10 - 3 (BK-1044) - 2 (BK-1047)
  assert.equal(getMemberBalance(state, 'player-2'), 8); // 10 - 2 (BK-1038)
  assert.equal(getMemberBalance(state, 'player-3'), 7); // 10 - 3 (BK-1041)
  assert.equal(getMemberBalance(state, 'player-4'), 10);
});

test('booking blocks own offer, fully booked offer, taken slot, past slot, overlap, max 3 active, and insufficient credits', () => {
  const seed = createSeedState(BASE_NOW);

  // (e) Own offer
  const ownRes = bookSkillSlot(seed, 'offer-1', 'slot-1-2', BASE_NOW);
  assert.equal(ownRes.ok, false);
  assert.match(ownRes.title, /Own Offer/i);

  // Fully booked offer (offer-6 has 0 open slots)
  const fullRes = bookSkillSlot(seed, 'offer-6', '', BASE_NOW);
  assert.equal(fullRes.ok, false);
  assert.match(fullRes.title, /Fully Booked/i);

  // (b) Taken slot (slot-1-1 is taken by BK-1041; test as player-2)
  const asPlayer2 = { ...seed, activeMemberId: 'player-2' };
  const takenRes = bookSkillSlot(asPlayer2, 'offer-1', 'slot-1-1', BASE_NOW);
  assert.equal(takenRes.ok, false);
  assert.match(takenRes.title, /Already Taken/i);

  // (b) Past unbooked slot (slot-2-2 is at BASE_NOW + 1d + 5h; check at BASE_NOW + 2d)
  const pastRes = bookSkillSlot(asPlayer2, 'offer-2', 'slot-2-2', BASE_NOW + 2 * 24 * 3600 * 1000);
  assert.equal(pastRes.ok, false);
  assert.match(pastRes.title, /In The Past/i);

  // (d) Overlapping slot (player-1 has BK-1047 at now + 3h, slot-11-1 is also now + 3h)
  const overlapRes = bookSkillSlot(seed, 'offer-11', 'slot-11-1', BASE_NOW);
  assert.equal(overlapRes.ok, false);
  assert.match(overlapRes.title, /Overlap/i);

  // (c) Max 3 active "Booked" sessions (player-1 has 2 active: BK-1044 and BK-1047)
  const thirdRes = bookSkillSlot(seed, 'offer-11', 'slot-11-2', BASE_NOW);
  assert.equal(thirdRes.ok, true);
  assert.ok(thirdRes.nextState);
  assert.equal(getMemberBalance(thirdRes.nextState, 'player-1'), 4); // 5 - 1

  const fourthRes = bookSkillSlot(thirdRes.nextState, 'offer-8', 'slot-8-1', BASE_NOW);
  assert.equal(fourthRes.ok, false);
  assert.match(fourthRes.title, /Limit Reached/i);

  // (a) Insufficient credits (player-1 has 4 credits left; offer-12 costs 5; cancel one first? No, test with player-4 who has 10)
  const p4 = { ...seed, activeMemberId: 'player-4' };
  const p4Book1 = bookSkillSlot(p4, 'offer-3', 'slot-3-1', BASE_NOW); // costs 5 -> bal 5
  assert.equal(p4Book1.ok, true);
  const p4Book2 = bookSkillSlot(p4Book1.nextState!, 'offer-5', 'slot-5-1', BASE_NOW); // costs 4 -> bal 1
  assert.equal(p4Book2.ok, true);
  const p4Fail = bookSkillSlot(p4Book2.nextState!, 'offer-7', 'slot-7-1', BASE_NOW); // costs 3, bal 1
  assert.equal(p4Fail.ok, false);
  assert.match(p4Fail.title, /Insufficient Credits/i);
});

test('cancellation enforces 2-hour refund rule (>=2h = 100%, <2h = floor(cost/2)) and re-opens slot', () => {
  const seed = createSeedState(BASE_NOW);

  // BK-1044 starts at now + 1h (<2h), cost = 3 => floor(3/2) = 1
  const lateCancel = cancelLearnerBooking(seed, 'BK-1044', BASE_NOW);
  assert.equal(lateCancel.ok, true);
  assert.ok(lateCancel.nextState);
  assert.equal(getMemberBalance(lateCancel.nextState, 'player-1'), 6); // 5 + 1
  const reopenedOffer4 = lateCancel.nextState.offers.find((o) => o.id === 'offer-4')!;
  const slot41 = reopenedOffer4.slots.find((s) => s.id === 'slot-4-1')!;
  assert.equal(slot41.isBooked, false);
  assert.equal(slot41.bookingId, undefined);

  // Cannot cancel an already Cancelled booking
  const doubleCancel = cancelLearnerBooking(lateCancel.nextState, 'BK-1044', BASE_NOW);
  assert.equal(doubleCancel.ok, false);

  // BK-1047 starts at now + 3h (>=2h), cost = 2 => 100% refund = 2
  const earlyCancel = cancelLearnerBooking(lateCancel.nextState, 'BK-1047', BASE_NOW);
  assert.equal(earlyCancel.ok, true);
  assert.equal(getMemberBalance(earlyCancel.nextState!, 'player-1'), 8); // 6 + 2

  // Odd cost 1 with <2h notice rounds down to 0
  const bookCost1 = bookSkillSlot(seed, 'offer-11', 'slot-11-2', BASE_NOW);
  assert.equal(bookCost1.ok, true);
  const newBookingId = bookCost1.nextState!.bookings[0].id;
  // Advance time to within 1 hour of slot-11-2 (slot-11-2 is +2d 2h)
  const closeNow = bookCost1.nextState!.bookings[0].startTimeMs - 30 * 60 * 1000;
  const zeroRefund = cancelLearnerBooking(bookCost1.nextState!, newBookingId, closeNow);
  assert.equal(zeroRefund.ok, true);
  assert.equal(getMemberBalance(zeroRefund.nextState!, 'player-1'), 4); // 5 - 1 + 0
});

test('mentor completion blocks before start time, blocks cancelled, credits mentor after start time, and allows 1-time rating', () => {
  const seed = createSeedState(BASE_NOW);

  // BK-1041 starts at now + 1h -> blocked before start time
  const earlyComplete = completeMentorBooking(seed, 'BK-1041', BASE_NOW);
  assert.equal(earlyComplete.ok, false);
  assert.match(earlyComplete.title, /Too Early/i);

  // Advance clock +2 Hours -> now BK-1041 is 1h in the past -> succeeds!
  const simPlus2 = advanceSimulatedClock(seed, 2);
  assert.equal(getEffectiveNow(simPlus2, BASE_NOW), BASE_NOW + TWO_HOURS_MS);
  const simComplete = completeMentorBooking(simPlus2, 'BK-1041', BASE_NOW);
  assert.equal(simComplete.ok, true);
  assert.equal(getMemberBalance(simComplete.nextState!, 'player-1'), 8); // 5 + 3

  // Reset clock returns effectiveNow back to BASE_NOW
  const resetState = resetSimulatedClock(simComplete.nextState!);
  assert.equal(getEffectiveNow(resetState, BASE_NOW), BASE_NOW);

  // Rating BK-1041 as player-3 (learner) works once and updates average
  const p3State = { ...resetState, activeMemberId: 'player-3' };
  const badRating = rateCompletedBooking(p3State, 'BK-1041', 6);
  assert.equal(badRating.ok, false);

  const ratedOnce = rateCompletedBooking(p3State, 'BK-1041', 4);
  assert.equal(ratedOnce.ok, true);
  const updatedOffer1 = ratedOnce.nextState!.offers.find((o) => o.id === 'offer-1')!;
  // Seed offer-1 had sum=49, count=10 -> +4 = 53/11 = 4.8
  assert.equal(getOfferAverageRating(updatedOffer1), 4.8);

  const ratedTwice = rateCompletedBooking(ratedOnce.nextState!, 'BK-1041', 5);
  assert.equal(ratedTwice.ok, false);
  assert.match(ratedTwice.title, /Already Rated/i);

  // Cancelled booking can never be completed by mentor
  const p1Cancel1044 = cancelLearnerBooking(seed, 'BK-1044', BASE_NOW).nextState!;
  const p2Mentor = { ...advanceSimulatedClock(p1Cancel1044, 2), activeMemberId: 'player-2' };
  const completeCancelled = completeMentorBooking(p2Mentor, 'BK-1044', BASE_NOW);
  assert.equal(completeCancelled.ok, false);
  assert.match(completeCancelled.title, /Cancelled/i);
});

test('createMentorOffer validates inputs strictly and sanitizeSkillSwapState recovers safely from corruption', () => {
  const seed = createSeedState(BASE_NOW);

  // Empty title rejected
  const badTitle = createMentorOffer(
    seed,
    {
      title: '  ',
      description: '',
      category: 'Coding',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      slotTimestampsMs: [BASE_NOW + 3600_000],
    },
    BASE_NOW
  );
  assert.equal(badTitle.ok, false);

  // Invalid cost rejected
  const badCost = createMentorOffer(
    seed,
    {
      title: 'Valid Title',
      description: '',
      category: 'Coding',
      level: 'Beginner',
      duration: 30,
      creditCost: 6,
      slotTimestampsMs: [BASE_NOW + 3600_000],
    },
    BASE_NOW
  );
  assert.equal(badCost.ok, false);

  // Past slot rejected
  const pastSlot = createMentorOffer(
    seed,
    {
      title: 'Valid Title',
      description: '',
      category: 'Coding',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      slotTimestampsMs: [BASE_NOW - 1000],
    },
    BASE_NOW
  );
  assert.equal(pastSlot.ok, false);

  // Valid offer created
  const okOffer = createMentorOffer(
    seed,
    {
      title: 'Rust Ownership Lab',
      description: 'Borrow checker mastery',
      category: 'Coding',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      slotTimestampsMs: [BASE_NOW + 7200_000],
    },
    BASE_NOW
  );
  assert.equal(okOffer.ok, true);
  assert.equal(okOffer.nextState!.offers.length, 13);

  // Corruption recovery
  const recoveredNull = sanitizeSkillSwapState(null, () => createSeedState(BASE_NOW));
  assert.equal(recoveredNull.offers.length, 12);

  const recoveredBadSlots = sanitizeSkillSwapState(
    { ...seed, offers: [{ ...seed.offers[0], slots: [null] }] },
    () => createSeedState(BASE_NOW)
  );
  assert.equal(recoveredBadSlots.offers.length, 12);
});
