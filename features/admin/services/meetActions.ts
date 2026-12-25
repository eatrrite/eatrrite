"use server";

import { refresh } from "next/cache";
import { getBookingSettings } from "@/features/appointment/services/bookingConfig";
import { createMeetLink } from "@/features/appointment/services/meetLink";
import { assertAdmin } from "@/features/auth/services/session";
import { db } from "@/services/database";
import { attempt, UserError, type ActionResult } from "@/utils/actionResult";
import { isUuid } from "@/utils/validate";

// "Generate Meet link": the same Apps Script as the website, saved on the appointment. The
// appointment's id becomes the calendar event id, so a double click never makes two events; a new
// link in place of an old one takes a new id.
export async function createMeetLinkAction(appointmentId: string): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    const [row] = isUuid(appointmentId)
      ? await db()`
          select l.name, a.service, a.meet_link, to_char(a.date, 'YYYY-MM-DD') as date, to_char(a.time, 'HH24:MI') as time
          from er_appointments a join er_leads l on l.id = a.lead_id where a.id = ${appointmentId}`
      : [];
    if (!row) throw new UserError("This appointment could not be found.");
    const { meetingMinutes } = await getBookingSettings();
    const meetLink = await createMeetLink({
      appointmentId: row.meet_link ? crypto.randomUUID() : appointmentId,
      name: row.name, service: row.service, date: row.date, time: row.time, minutes: meetingMinutes,
    });
    await db()`update er_appointments set meet_link = ${meetLink} where id = ${appointmentId}`;
    refresh();
    return {};
  }, "Could not create the Google Meet link. Please try again.");
}
