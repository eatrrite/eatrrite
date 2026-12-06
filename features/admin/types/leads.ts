import type { DateRange } from "react-day-picker";
import type { AppointmentDateFilter } from "@/features/admin/types/appointments";

// The Leads list: its filters and order.

export type LeadAgeFilter = "all" | "under18" | "18-30" | "31-45" | "46plus";

/** List order by when the lead was added (created_at). */
export type LeadSort = "newest" | "oldest";

export type LeadListFilters = {
  query: string;
  age: LeadAgeFilter;
  /** Leads added today, this week or this month (by created_at). */
  date: AppointmentDateFilter;
  sort: LeadSort;
  /** Leads added between these days. */
  dateRange?: DateRange;
};
