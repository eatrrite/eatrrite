"use server";

import { assertAdmin } from "@/features/auth/services/session";
import { PAYMENT_STATUSES } from "@/features/admin/constants/appointments";
import { db } from "@/services/database";
import type { PaymentStatus } from "@/types/appointment";
import { attempt, UserError, type ActionResult } from "@/utils/actionResult";
import { isUuid } from "@/utils/validate";

// Bulk changes from the Leads and Appointments lists. Each checks the session, accepts only
// well-formed ids, and runs as one statement, so it all saves or nothing does.
const MAX_IDS = 1000;

function cleanIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) throw new UserError("Nothing selected.");
  const unique = [...new Set(ids.filter(isUuid))];
  if (unique.length === 0) throw new UserError("Nothing selected.");
  if (unique.length > MAX_IDS) throw new UserError(`Select at most ${MAX_IDS} at a time.`);
  return unique;
}

// The database removes each lead's appointments with it (on delete cascade).
export async function deleteLeadsAction(ids: string[]): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    await db()`delete from er_leads where id = any(${cleanIds(ids)}::uuid[])`;
    return {};
  }, "Could not delete the leads.");
}

export async function deleteAppointmentsAction(ids: string[]): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    await db()`delete from er_appointments where id = any(${cleanIds(ids)}::uuid[])`;
    return {};
  }, "Could not delete the appointments.");
}

// Cancelled appointments stay cancelled: their slot may already be booked by someone else.
export async function completeAppointmentsAction(ids: string[]): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    await db()`
      update er_appointments set status = 'completed'
      where id = any(${cleanIds(ids)}::uuid[]) and status in ('upcoming', 'not-attended')`;
    return {};
  }, "Could not update the appointments.");
}

// Sets the payment: "paid" once the fee is received (paid_at keeps the first time), "refunded"
// once it is given back (paid_at kept), "due" again (paid_at cleared).
export async function setAppointmentsPaymentAction(ids: string[], status: PaymentStatus): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    if (!PAYMENT_STATUSES.includes(status)) throw new UserError("Unknown payment status.");
    await db()`
      update er_appointments
      set payment_status = ${status},
        paid_at = case when ${status} = 'due' then null else coalesce(paid_at, now()) end
      where id = any(${cleanIds(ids)}::uuid[]) and payment_status <> ${status}`;
    return {};
  }, "Could not update the payment.");
}
