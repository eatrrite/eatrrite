// Wording shared by the customer and team booking emails.

/** "Tue, 10 Nov, 11:30 AM IST", for subject lines. */
export function bookingWhen(data) {
  return `${data.shortDate}, ${data.time} IST`;
}

/** The booking as rows of the details card. */
export function bookingRows(data) {
  return [
    ["Program", data.service],
    ["Date", data.longDate],
    ["Time", `${data.time} IST`],
    ["Duration", `${data.meetingMinutes} minutes`],
    ["Where", "Online, on Google Meet"],
  ];
}
