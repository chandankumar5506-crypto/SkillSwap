export type TabId = 'marketplace' | 'wallet' | 'sessions' | 'mentor';

export type SkillCategory = 'Coding' | 'Music' | 'Design' | 'Languages' | 'Academics';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerEntryType = 'Booking' | 'Refund' | 'Earning';

export interface Member {
  id: string;
  name: string;
  mentorLabel: string;
  badgeCode: string;
  role: string;
  startingCredits: number;
}

export interface TimeSlot {
  id: string;
  startTimeMs: number;
  isBooked: boolean;
  bookingId?: string;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  mentorName: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number; // 1 to 5
  ratingSum: number;
  ratingCount: number;
  slots: TimeSlot[];
}

export interface Booking {
  id: string; // e.g., BK-4821
  offerId: string;
  slotId: string;
  skillTitle: string;
  category: SkillCategory;
  mentorId: string;
  mentorName: string;
  learnerId: string;
  learnerName: string;
  startTimeMs: number;
  duration: SessionDuration;
  creditCost: number;
  status: BookingStatus;
  createdAtMs: number;
  ratingGiven?: number; // 1-5 once rated
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  dateMs: number;
  type: LedgerEntryType;
  sessionId: string; // Booking ID e.g., BK-4821
  description: string;
  amount: number; // negative for Booking, positive for Refund/Earning
}

export interface SkillSwapState {
  version: number;
  activeMemberId: string;
  isTimeSimulatedPlus2h: boolean;
  simulatedOffsetHours: number;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
}

export interface ToastMessage {
  id: string;
  kind: 'success' | 'error';
  title: string;
  message: string;
}
