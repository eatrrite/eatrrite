import type { LucideIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";
import type { IconTone } from "@/features/admin/constants/styles";
import type { AppointmentStatus } from "@/types/appointment";

export type AppointmentTrendPoint = {
  date: string;
  label: string;
  count: number;
};

export type DashboardAppointmentStatus = "completed" | "in_progress" | "upcoming";

export type DashboardAppointment = {
  id: string;
  time: string;
  leadName: string;
  service: string;
  status: DashboardAppointmentStatus;
};

export type RecentLeadRow = {
  id: string;
  name: string;
  lastAppointmentLabel: string;
};

export type DashboardRange = "all" | "7d" | "month" | "3m" | "6m";
export type DashboardStatusFilter = "all" | AppointmentStatus;

export type DashboardFilters = {
  range: DashboardRange;
  status: DashboardStatusFilter;
  dateRange?: DateRange;
};

/** A stretch of time the dashboard counts in. No start: from the beginning. */
export type DateWindow = {
  start: Date | null;
  end: Date;
};

export type StatsCardModel = {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  tone: IconTone;
  trendPercent: number | null;
  trendLabel: string;
};
