import { APPOINTMENT_STATUS_FILTER_OPTIONS } from "@/features/admin/constants/appointments";
import type { DashboardRange } from "@/features/admin/types/dashboard";

// Choices on the Dashboard: the stats filters and the to-do filters.

export const DASHBOARD_RANGE_OPTIONS: { value: DashboardRange; label: string }[] = [
  { value: "all", label: "All time" },
  { value: "7d", label: "Last 7 days" },
  { value: "month", label: "This month" },
  { value: "3m", label: "Last 3 months" },
  { value: "6m", label: "Last 6 months" },
];

export const DASHBOARD_STATUS_OPTIONS = APPOINTMENT_STATUS_FILTER_OPTIONS;

export const TODO_DAY_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "date", label: "Pick a date…" },
  { value: "all", label: "All to-dos" },
] as const;

export const TODO_STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
] as const;
