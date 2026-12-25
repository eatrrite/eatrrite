import type { DetailRow } from "@/emails/parts";
import type { BookingMessageData } from "@/features/appointment/types/bookingMessage";

// Wording shared by the customer and team booking emails.

/** "Tue, 10 Nov, 11:30 AM IST", for subject lines. */
export function bookingWhen(data: BookingMessageData): string {
  return `${data.shortDate}, ${data.time} IST`;
}

/** The booking as rows of the details card. */
export function bookingRows(data: BookingMessageData): DetailRow[] {
  return [
    ["Program", data.service],
    ["Date", data.longDate],
    ["Time", `${data.time} IST`],
    ["Duration", `${data.meetingMinutes} minutes`],
    ["Where", "Online, on Google Meet"],
  ];
}
