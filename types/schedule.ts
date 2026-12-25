// The weekly working hours (er_schedule_slots): one entry per weekday, Monday first.

export type Weekday = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

/** One stretch of working hours, as "HH:mm" strings. */
export type WorkingWindow = {
  id: string;
  openTime: string;
  closeTime: string;
};

export type DaySchedule = {
  day: Weekday;
  isOpen: boolean;
  windows: WorkingWindow[];
};
