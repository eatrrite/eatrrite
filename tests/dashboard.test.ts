import { expect, test } from "bun:test";
import type { DashboardFilters } from "@/features/admin/types/dashboard";
import { currentPeriod, isInPeriod, previousPeriod } from "@/features/admin/utils/dashboardPeriods";
import { countDue, percentChange, sumRevenue } from "@/features/admin/utils/dashboardStats";
import { anAppointment } from "./adminRecords";

const TODAY = "2026-12-25";
const ALL = { from: null, to: TODAY };
const filters = (changes: Partial<DashboardFilters>): DashboardFilters => ({ range: "all", status: "all", ...changes });

test("each range and the one before it", () => {
  expect(currentPeriod(filters({ range: "7d" }), TODAY)).toEqual({ from: "2026-12-19", to: TODAY });
  expect(previousPeriod(filters({ range: "7d" }), TODAY)).toEqual({ from: "2026-12-12", to: "2026-12-18" });
  expect(previousPeriod(filters({ range: "month" }), TODAY)).toEqual({ from: "2026-11-01", to: "2026-11-30" });
  expect(previousPeriod(filters({}), TODAY)).toBeNull();
});

test("picked dates win over the range and compare with as many days before", () => {
  const picked = filters({ range: "7d", dateRange: { from: new Date(2026, 11, 10), to: new Date(2026, 11, 12) } });
  expect(currentPeriod(picked, TODAY)).toEqual({ from: "2026-12-10", to: "2026-12-12" });
  expect(previousPeriod(picked, TODAY)).toEqual({ from: "2026-12-07", to: "2026-12-09" });
});

test("days are counted in India time", () => {
  expect(isInPeriod("2026-12-24T20:00:00Z", { from: TODAY, to: TODAY })).toBe(true);
});

test("a refunded fee is not revenue; a cancelled one counts until it is refunded", () => {
  const list = [anAppointment(), anAppointment({ status: "cancelled" }), anAppointment({ paymentStatus: "refunded" }), anAppointment({ paymentStatus: "due" })];
  expect(sumRevenue(list, ALL, 800)).toBe(1600);
});

test("a cancelled appointment owes nothing", () => {
  expect(countDue([anAppointment({ paymentStatus: "due" }), anAppointment({ paymentStatus: "due", status: "cancelled" })], ALL)).toBe(1);
});

test("change in percent", () => {
  expect(percentChange(3, 2)).toBe(50);
  expect(percentChange(0, 0)).toBe(0);
  expect(percentChange(2, 0)).toBeNull();
});
