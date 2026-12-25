"use server";

import { refresh } from "next/cache";
import { PAYMENT_STATUSES } from "@/features/admin/constants/appointments";
import { getBookingConfig, listAppointments } from "@/features/admin/services/adminQueries";
import { appointmentMistake } from "@/features/admin/utils/checkAppointment";
import { adminSlotError } from "@/features/appointment/utils/appointmentSlots";
import { assertAdmin } from "@/features/auth/services/session";
import { db } from "@/services/database";
import type { AppointmentInput, PaymentStatus } from "@/types/appointment";
import { attempt, UserError, type ActionResult } from "@/utils/actionResult";
import { cleanIds } from "@/features/admin/utils/cleanIds";

// Appointments. Each action checks the session first; refresh() then reloads the page's data.

// Throws when the form is wrong or the time breaks a booking rule. It reads the database, not
// what the browser had on screen.
async function checkAppointment(input: AppointmentInput, id?: string) {
  const [{ days, settings, services }, appointments] = await Promise.all([getBookingConfig(), listAppointments()]);
  const original = appointments.find((item) => item.id === id);
  if (id && !original) throw new UserError("This appointment could not be found.");
  // A renamed service stays valid on the appointments that already have it.
  const mistake = appointmentMistake(input, original ? [...services, original.service] : services);
  if (mistake) throw new UserError(mistake);
  const problem = adminSlotError(input, days, appointments, settings, original);
  if (problem) throw new UserError(problem);
}

async function addAppointment(input: AppointmentInput): Promise<string> {
  const paidAt = input.paymentStatus === "due" ? null : new Date();
  const [row] = await db()`
    insert into er_appointments (lead_id, date, time, service, status, notes, payment_status, paid_at)
    values (${input.leadId}, ${input.date}, ${input.time}, ${input.service}, ${input.status},
            ${input.notes ?? null}, ${input.paymentStatus}, ${paidAt})
    returning id`;
  return row.id;
}

// The Meet link was made in the old lead's name, so it goes when the lead changes. paid_at is set
// when first paid, kept while paid or refunded, and cleared when marked due.
async function updateAppointment(id: string, input: AppointmentInput): Promise<string> {
  await db()`
    update er_appointments set
      meet_link = case when lead_id = ${input.leadId} then meet_link end,
      lead_id = ${input.leadId}, date = ${input.date}, time = ${input.time}, service = ${input.service},
      status = ${input.status}, notes = ${input.notes ?? null}, payment_status = ${input.paymentStatus},
      paid_at = case when ${input.paymentStatus} = 'due' then null else coalesce(paid_at, now()) end
    where id = ${id}`;
  return id;
}

// Adds an appointment, or changes the one with this id. Returns the appointment's id.
export async function saveAppointmentAction(input: AppointmentInput, id?: string): Promise<ActionResult<{ id: string }>> {
  return attempt(async () => {
    await assertAdmin();
    await checkAppointment(input, id);
    const savedId = id ? await updateAppointment(id, input) : await addAppointment(input);
    refresh();
    return { id: savedId };
  }, "Could not save the appointment.");
}

export async function deleteAppointmentsAction(ids: string[]): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    await db()`delete from er_appointments where id = any(${cleanIds(ids)}::uuid[])`;
    refresh();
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
    refresh();
    return {};
  }, "Could not update the appointments.");
}

// "Mark as paid" and "Mark as refunded" in the details. paid_at keeps the first time it was paid.
export async function setPaymentAction(id: string, status: PaymentStatus): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    if (!PAYMENT_STATUSES.includes(status)) throw new UserError("Unknown payment status.");
    await db()`
      update er_appointments set payment_status = ${status},
        paid_at = case when ${status} = 'due' then null else coalesce(paid_at, now()) end
      where id = any(${cleanIds([id])}::uuid[])`;
    refresh();
    return {};
  }, "Could not update the payment.");
}
