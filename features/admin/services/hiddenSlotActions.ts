"use server";

import { assertAdmin } from "@/features/auth/services/session";
import { isValidDate } from "@/features/appointment/utils/time";
import { db } from "@/services/database";
import { attempt, UserError, type ActionResult } from "@/utils/actionResult";

// Hides or shows one start time on the website.
export async function setSlotHiddenAction(date: string, time: string, hidden: boolean): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    if (!isValidDate(date) || !/^\d{2}:\d{2}$/.test(time)) throw new UserError("Choose a valid date and time.");
    if (hidden) await db()`insert into er_hidden_slots (date, time) values (${date}::date, ${time}::time) on conflict do nothing`;
    else await db()`delete from er_hidden_slots where date = ${date}::date and time = ${time}::time`;
    return {};
  }, "Could not change the slot.");
}
