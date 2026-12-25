import { weekdayName } from "@/utils/appointment/hours";
import { isValidDate, toMinutes, toTime } from "@/utils/shared/dateTime";

// The start times the admin can pick (docs/features.md). The admin may use past and hidden times;
// the customer's stricter rules are in the API, which checks every booking again.

// Every start time the working hours offer on a date, whether or not it is free.
function startTimes(date, { days, settings }) {
  const windows = days.find((item) => item.day === weekdayName(date))?.windows ?? [];
  const times = [];
  for (const window of windows) {
    const lastStart = toMinutes(window.closeTime) - settings.meetingMinutes;
    for (let start = toMinutes(window.openTime); start <= lastStart; start += settings.startStepMinutes) times.push(toTime(start));
  }
  return times;
}

// True when a booking is too close to this one. Bookings may touch but not overlap.
export function isTaken({ date, time }, { taken, settings }) {
  return taken.some((other) => other.date === date && Math.abs(toMinutes(other.time) - toMinutes(time)) < settings.blockMinutes);
}

// The start times that can be booked on a date.
export function openTimes(date, source) {
  if (!isValidDate(date)) return [];
  return startTimes(date, source).filter((time) => !isTaken({ date, time }, source));
}
