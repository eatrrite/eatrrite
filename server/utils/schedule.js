import { WEEKDAYS } from "./hours";

// Checks of the weekly hours. Times are "HH:mm", so comparing them as text gives their order

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

function isWindow(window) {
  return TIME.test(window?.openTime) && TIME.test(window?.closeTime);
}

// True for seven days, each weekday once, with a list of windows. Without this, a request that left out days
// would delete their hours
export function isWholeWeek(days) {
  if (!Array.isArray(days) || days.length !== WEEKDAYS.length) return false;
  const hasEveryDay = WEEKDAYS.every((name) => days.some((item) => item?.day === name));
  return hasEveryDay && days.every((item) => Array.isArray(item.windows) && item.windows.every(isWindow));
}

// True when a window ends before it starts, or overlaps another
function hasProblem(windows) {
  if (windows.some((window) => window.closeTime <= window.openTime)) return true;
  const sorted = [...windows].sort((a, b) => a.openTime.localeCompare(b.openTime));
  return sorted.some((window, index) => index > 0 && window.openTime < sorted[index - 1].closeTime);
}

// True when any open day has a window to fix
export function weekHasProblems(days) {
  return days.some((day) => day.isOpen && hasProblem(day.windows));
}
