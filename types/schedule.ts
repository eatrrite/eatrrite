// The weekly working hours as the Schedule page edits them (er_schedule_slots).

export type Weekday = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export type ScheduleTimeSlot = {
  id: string;
  openTime: string;
  closeTime: string;
};

export type DaySchedule = {
  day: Weekday;
  isOpen: boolean;
  slots: ScheduleTimeSlot[];
};
