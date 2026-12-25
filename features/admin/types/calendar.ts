export type CalendarView = "month" | "week" | "day";

/** Where something sits on the day timeline, in pixels from the top. */
export type TimelineSpan = { topPx: number; heightPx: number };

/** An appointment's place: its span, its column, and how many columns share that time. */
export type BlockPlace = TimelineSpan & { col: number; cols: number };
