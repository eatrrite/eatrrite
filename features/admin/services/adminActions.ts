"use server";

import { updateTag } from "next/cache";
import { listAppointments } from "@/features/admin/services/adminQueries";
import { toAppointment, toLead, type AppointmentRow, type LeadRow } from "@/features/admin/services/adminRows";
import { BOOKING_CONFIG_TAG, getBookingSettings, getQuestions, getScheduleDays, getServices } from "@/features/appointment/services/bookingConfig";
import { adminSlotError } from "@/features/appointment/utils/appointmentSlots";
import { ageLimits } from "@/features/appointment/utils/questionnaire";
import { appointmentMistake } from "@/features/admin/utils/checkAppointment";
import { checkLead } from "@/features/admin/utils/checkLead";
import { assertAdmin } from "@/features/auth/services/session";
import { db } from "@/services/database";
import type { Appointment, AppointmentInput } from "@/types/appointment";
import type { Lead } from "@/types/lead";
import type { DaySchedule } from "@/types/schedule";
import type { AdminSettings } from "@/features/admin/types/settings";
import { attempt, UserError, type ActionResult } from "@/utils/actionResult";
import { isUuid } from "@/utils/validate";
import { weekHasProblems } from "@/features/admin/utils/schedule";

// Every admin change goes through here. Each action checks the session first.
export async function saveLeadAction(lead: Lead): Promise<ActionResult<{ lead: Lead }>> {
  return attempt(async () => {
    await assertAdmin();
    if (!isUuid(lead.id)) throw new UserError("This lead could not be found.");
    const checked = checkLead(lead, ageLimits(await getQuestions()));
    if (!checked.ok) throw new UserError(checked.error);
    const { name, phone, email, age, gender, profession, address } = checked.data;
    const [row] = await db()`
      insert into er_leads (id, name, phone, email, age, gender, profession, address)
      values (${lead.id}, ${name}, ${phone}, ${email ?? null}, ${age ?? null},
              ${gender ?? null}, ${profession ?? null}, ${address ?? null})
      on conflict (id) do update set
        name = excluded.name, phone = excluded.phone, email = excluded.email, age = excluded.age,
        gender = excluded.gender, profession = excluded.profession, address = excluded.address
      returning *`;
    return { lead: toLead(row as LeadRow) };
  }, "Could not save the lead.");
}

export async function deleteLeadAction(id: string): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    if (!isUuid(id)) throw new UserError("This lead could not be found.");
    await db()`delete from er_leads where id = ${id}`;
    return {};
  }, "Could not delete the lead.");
}

// Checks the booking rules against the database, not the browser's copy, then saves.
export async function saveAppointmentAction(input: AppointmentInput, id?: string): Promise<ActionResult<{ appointment: Appointment }>> {
  return attempt(async () => {
    await assertAdmin();
    const [days, settings, services, appointments] = await Promise.all([getScheduleDays(), getBookingSettings(), getServices(), listAppointments()]);
    const original = appointments.find((item) => item.id === id);
    if (id && !original) throw new UserError("This appointment could not be found.");
    // A renamed service stays valid on the appointments that already have it.
    const mistake = appointmentMistake(input, original ? [...services, original.service] : services);
    if (mistake) throw new UserError(mistake);
    const problem = adminSlotError(input, days, appointments, settings, original);
    if (problem) throw new UserError(problem);

    const answers = JSON.stringify(input.questionnaire);
    const [row] = await db()`
      insert into er_appointments (id, lead_id, date, time, service, status, notes, meet_link, payment_id, payment_status, paid_at, questionnaire)
      values (${id ?? crypto.randomUUID()}, ${input.leadId}, ${input.date}, ${input.time}, ${input.service}, ${input.status},
              ${input.notes ?? null}, ${input.meetLink ?? null}, ${input.paymentId ?? null}, ${input.paymentStatus},
              ${input.paymentStatus === "due" ? null : new Date()}, ${answers}::jsonb)
      on conflict (id) do update set
        lead_id = excluded.lead_id, date = excluded.date, time = excluded.time, service = excluded.service,
        status = excluded.status, notes = excluded.notes, meet_link = excluded.meet_link, questionnaire = excluded.questionnaire,
        payment_status = excluded.payment_status,
        -- paid_at: set when first paid, kept while paid or refunded, cleared when marked due.
        paid_at = case when excluded.payment_status = 'due' then null else coalesce(er_appointments.paid_at, now()) end
      returning id, lead_id, to_char(date, 'YYYY-MM-DD') as date, to_char(time, 'HH24:MI') as time,
        service, status, notes, meet_link, payment_id, payment_status, paid_at, questionnaire, created_at, updated_at`;
    return { appointment: toAppointment(row as AppointmentRow) };
  }, "Could not save the appointment.");
}

export async function deleteAppointmentAction(id: string): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    if (!isUuid(id)) throw new UserError("This appointment could not be found.");
    await db()`delete from er_appointments where id = ${id}`;
    return {};
  }, "Could not delete the appointment.");
}

// Replaces the weekly hours with what the Schedule page shows. A week with a window that ends
// before it starts, or with overlapping windows, is refused (the page shows what to fix), so
// nothing is dropped silently. Closed days have no rows.
export async function saveScheduleAction(days: DaySchedule[]): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    if (weekHasProblems(days)) throw new UserError("Some hours end before they start or overlap. Fix the highlighted times.");
    const sql = db();
    const inserts = days
      .filter((day) => day.isOpen)
      .flatMap((day) =>
        day.slots
          .map((slot) => sql`
            insert into er_schedule_slots (id, weekday, start_time, end_time)
            values (${isUuid(slot.id) ? slot.id : crypto.randomUUID()}, ${day.day}, ${slot.openTime}, ${slot.closeTime})`),
      );
    await sql.transaction([sql`delete from er_schedule_slots`, ...inserts]);
    updateTag(BOOKING_CONFIG_TAG);
    return {};
  }, "Could not save the schedule.");
}

export async function savePreferencesAction(preferences: AdminSettings): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    await db()`
      update er_settings set
        email_reminders = ${preferences.emailReminders}, sms_reminders = ${preferences.smsReminders},
        appointment_emails = ${preferences.appointmentEmails}, marketing_emails = ${preferences.marketingEmails},
        desktop_notifications = ${preferences.desktopNotifications}, weekly_digest = ${preferences.weeklyDigest}
      where id`;
    return {};
  }, "Could not save the setting.");
}
