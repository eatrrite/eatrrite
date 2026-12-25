import type { DaySchedule } from "@/types/schedule";

/** A start time on a date: booked, held, hidden or open. */
export type Slot = { date: string; time: string };

/** Booking rules, from the er_settings row. */
export type BookingSettings = {
  /** Length of the customer's call. The last start of a window is this long before it closes. */
  meetingMinutes: number;
  /** Consultant buffer after each call. */
  prepMinutes: number;
  /** Time one booking occupies: the call plus the buffer. No two bookings may overlap it. */
  blockMinutes: number;
  /** Start times are offered every this many minutes inside each working window. */
  startStepMinutes: number;
  /** A payment in progress holds its slot for this long. */
  holdMinutes: number;
  /** Customers can book from today up to and including this many days ahead. */
  bookingDaysAhead: number;
  /** The booking fee, charged through Razorpay. */
  feeRupees: number;
};

/** What the slot rules read: the working hours, the rules, the taken slots and the hidden ones. */
export type SlotSource = { days: DaySchedule[]; settings: BookingSettings; taken: Slot[]; hidden: Slot[] };

/** The admin may also use hidden slots, past times and any date. */
export type SlotOptions = { isAdmin?: boolean; now?: { date: string; minutes: number } };

type SlotErrorCode = "invalid-date" | "not-offered" | "out-of-window" | "past" | "taken";
export type SlotError = { code: SlotErrorCode; message: string };
