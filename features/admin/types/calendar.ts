export type CalendarView = "month" | "week" | "day";

export type CalendarMonthCell = {
  date: Date;
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
};

export type CalendarWeekDay = {
  date: Date;
  dateKey: string;
  dayNumber: number;
  weekdayShort: string;
  isToday: boolean;
  isSelected: boolean;
};

/** Where an appointment sits on the day timeline, in pixels. */
export type BlockLayout = {
  topPx: number;
  heightPx: number;
};

export type OverlapInput = { id: string; topPx: number; heightPx: number };

/** A block's column, and how many columns its group of overlapping blocks needs. */
export type OverlapSlot = { col: number; cols: number };
