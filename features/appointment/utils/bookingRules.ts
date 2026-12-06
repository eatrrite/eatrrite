import { DEFAULT_BOOKING_SETTINGS } from "@/features/appointment/constants/appointment-settings";
import type { BookingInput } from "@/features/appointment/types/booking";
import type { BookingError, SlotContext, SlotSource } from "@/features/appointment/types/slots";
import { availableTimes, isDisabledSlot, isPastSlot, offeredTimes } from "@/features/appointment/utils/slots";
import { addDays, isValidDate, nowIst, parseClock } from "@/features/appointment/utils/time";

// The customer's booking rules: which days and times they may book, and a clean booking form.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[6-9]\d{9}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;

// Today up to and including `daysAhead` days ahead.
export function isBookableDate(date: string, today = nowIst().date, daysAhead = DEFAULT_BOOKING_SETTINGS.bookingDaysAhead): boolean {
  if (!isValidDate(date)) return false;
  return date >= today && date <= addDays(today, daysAhead);
}

// Why a slot cannot be booked, or null when it can. Checks run in the PHP order:
// valid date, offered and not hidden, inside the booking window, not past, not taken.
export function bookingError(date: string, time: string, context: SlotContext = {}): BookingError | null {
  const { now = nowIst(), weekly, settings = DEFAULT_BOOKING_SETTINGS, disabled = [] } = context;
  const normalized = parseClock(time);
  if (!isValidDate(date)) return { code: "invalid-date", message: "Choose a valid appointment date." };
  const offered = normalized !== null && offeredTimes(date, weekly, settings).includes(normalized);
  if (!offered || isDisabledSlot(date, normalized, disabled)) {
    return { code: "not-offered", message: "That time slot is not offered." };
  }
  if (!isBookableDate(date, now.date, settings.bookingDaysAhead)) {
    return { code: "out-of-window", message: `Please choose a date within the next ${settings.bookingDaysAhead} days.` };
  }
  if (isPastSlot(date, normalized, now)) return { code: "past", message: "That time has already passed. Pick another slot." };
  if (!availableTimes(date, { ...context, settings, now }).includes(normalized)) {
    return { code: "taken", message: "That slot was just booked. Please pick another time." };
  }
  return null;
}

// Times a customer can pick on a date: the working hours, minus booked and held blocks and hidden slots.
export function customerTimes(date: string, source: SlotSource, today = nowIst().date): string[] {
  if (!isBookableDate(date, today, source.settings.bookingDaysAhead)) return [];
  return availableTimes(date, { weekly: source.weekly, settings: source.settings, occupied: source.occupied, disabled: source.hidden });
}

// Open times for every bookable day, today included, keyed by date. Days with none are left out.
export function customerAvailability(source: SlotSource, today = nowIst().date): Record<string, string[]> {
  const days: Record<string, string[]> = {};
  for (let index = 0; index <= source.settings.bookingDaysAhead; index += 1) {
    const date = addDays(today, index);
    const times = customerTimes(date, source, today);
    if (times.length > 0) days[date] = times;
  }
  return days;
}

// Why a customer cannot book this slot, or null when they can.
export function customerSlotError(date: string, time: string, source: SlotSource): BookingError | null {
  return bookingError(date, time, { weekly: source.weekly, settings: source.settings, occupied: source.occupied, disabled: source.hidden });
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// Returns a clean booking, or an error message for the customer. `services` is er_services.
export function validateBooking(body: Record<string, unknown>, services: string[]): BookingInput | string {
  const input: BookingInput = {
    name: text(body.name),
    email: text(body.email).toLowerCase(),
    phone: text(body.phone).replace(/\D/g, "").slice(-10),
    service: text(body.service),
    date: text(body.date),
    time: text(body.time),
  };
  if (!services.includes(input.service)) return "Please select a service.";
  if (input.name.length < 2 || input.name.length > 80) return "Please enter your full name.";
  if (!EMAIL.test(input.email)) return "Please enter a valid email address.";
  if (!PHONE.test(input.phone)) return "Please enter a valid 10-digit mobile number.";
  if (!DATE.test(input.date) || !TIME.test(input.time)) return "Select an available date and time to continue.";
  return input;
}
