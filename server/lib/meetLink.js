// Gets a Google Meet link from our Google Apps Script (apps-script/Code.gs), which adds the consultation
// to the script owner's Google Calendar with a Meet
const TIMEOUT_MS = 30_000;

// A Meet-style link for local development, where the Apps Script is not set up
function placeholderMeetLink() {
  const part = () => Math.random().toString(36).slice(2, 5);
  return `https://meet.google.com/${part()}-${part()}-${part()}`;
}

// The Meet link for an appointment. The script makes the calendar event's id from appointmentId, so asking
// twice for one appointment gives the same link. Throws when there is no link
export async function createMeetLink({ appointmentId, name, service, date, time, minutes }) {
  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) return placeholderMeetLink();

  const start = `${date}T${time}:00+05:30`;
  const end = new Date(new Date(start).getTime() + minutes * 60_000).toISOString();

  // Apps Script answers through a redirect, which fetch follows
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({
      action: "create_meet",
      secret,
      appointment_id: appointmentId,
      name,
      service,
      start_iso: start,
      end_iso: end,
    }),
  });
  const data = await response.json().catch(() => null); // an HTML error page is not JSON
  if (!data?.ok || !data.meet_link) throw new Error(data?.error ?? "The Google Meet link was not returned.");
  return data.meet_link;
}
