import type { Weekday } from "@/types/schedule";

export const WEEKDAY_LABELS: Record<Weekday, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

/** A new working window starts as 9:00 AM to 1:00 PM. */
export const NEW_WINDOW = { openTime: "09:00", closeTime: "13:00" } as const;
