"use server";

import { refresh, updateTag } from "next/cache";
import { weekHasProblems } from "@/features/admin/utils/schedule";
import { BOOKING_CONFIG_TAG } from "@/features/appointment/services/bookingConfig";
import { assertAdmin } from "@/features/auth/services/session";
import { db } from "@/services/database";
import type { DaySchedule } from "@/types/schedule";
import { attempt, UserError, type ActionResult } from "@/utils/actionResult";
import { isValidDate } from "@/utils/dateTime";
import { isUuid } from "@/utils/validate";

// Replaces the weekly hours with what the Schedule page shows. A week with a window that ends
// before it starts, or with overlapping windows, is refused (the page shows what to fix), so
// nothing is dropped silently. Closed days have no rows.
export async function saveScheduleAction(days: DaySchedule[]): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    if (weekHasProblems(days)) throw new UserError("Some hours end before they start or overlap. Fix the highlighted times.");
    const sql = db();
    const openDays = days.filter((day) => day.isOpen);
    const inserts = openDays.flatMap((day) =>
      day.windows.map((window) => sql`
        insert into er_schedule_slots (id, weekday, start_time, end_time)
        values (${isUuid(window.id) ? window.id : crypto.randomUUID()}, ${day.day}, ${window.openTime}, ${window.closeTime})`),
    );
    await sql.transaction([sql`delete from er_schedule_slots`, ...inserts]);
    updateTag(BOOKING_CONFIG_TAG);
    refresh();
    return {};
  }, "Could not save the schedule.");
}

// Hides or shows one start time on the website.
export async function setSlotHiddenAction(date: string, time: string, hidden: boolean): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    if (!isValidDate(date) || !/^\d{2}:\d{2}$/.test(time)) throw new UserError("Choose a valid date and time.");
    if (hidden) await db()`insert into er_hidden_slots (date, time) values (${date}::date, ${time}::time) on conflict do nothing`;
    else await db()`delete from er_hidden_slots where date = ${date}::date and time = ${time}::time`;
    refresh();
    return {};
  }, "Could not change the slot.");
}
