import { Suspense } from "react";
import { connection } from "next/server";
import { getBookingConfig } from "@/services/appointment/getBookingConfig";
import { hoursNote } from "@/utils/appointment/hours";

// The same hours the database started with. Shown while the API is read, or when it cannot be.
const STARTING_HOURS =
  "Mon–Thu 11:30 AM–2:00 PM, 3:30 PM–5:30 PM, 8:30 PM–9:30 PM · Fri unavailable · Sat 11:30 AM–2:30 PM · Sun 11:30 AM–1:00 PM";

// Read per visit, not at build time, so a change on the admin Schedule page shows here within minutes.
async function SavedHours() {
  await connection();
  try {
    const { days } = await getBookingConfig();
    return hoursNote(days);
  } catch (error) {
    console.error(`Working hours could not be read: ${error.message}`);
    return STARTING_HOURS;
  }
}

// The consultation hours as a sentence, for the top bar, footer and contact page.
export function WorkingHours() {
  return (
    <Suspense fallback={STARTING_HOURS}>
      <SavedHours />
    </Suspense>
  );
}
