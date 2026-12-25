import type { Weekday } from "@/types/schedule";
import { toTime } from "@/utils/dateTime";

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

/** Every half hour of the day as "HH:mm", for the working hours. */
export const HALF_HOUR_TIMES: string[] = Array.from({ length: 48 }, (_, index) => toTime(index * 30));
