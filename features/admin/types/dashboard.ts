import type { DateRange } from "react-day-picker";
import type { AppointmentStatus } from "@/types/appointment";

export type AppointmentTrendPoint = { date: string; label: string; count: number };

export type RecentLead = { id: string; name: string; /** The date of their latest appointment; null when they have none. */ lastAppointment: string | null };

export type DashboardRange = "all" | "7d" | "month" | "3m" | "6m";

export type DashboardFilters = {
  range: DashboardRange;
  status: "all" | AppointmentStatus;
  /** Picked dates win over `range`. */
  dateRange?: DateRange;
};

/** The days a dashboard total counts, both ends included. No `from`: from the beginning. */
export type Period = { from: string | null; to: string };
