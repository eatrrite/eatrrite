import { Suspense } from "react";
import { connection } from "next/server";
import { getScheduleDays } from "@/features/appointment/services/bookingConfig";
import { hoursNote } from "@/features/appointment/utils/hours";

// The same as the starting rows in er_schedule_slots. Shown while the database is read, or when it cannot be.
const STARTING_HOURS =
  "Mon–Thu 11:30 AM–2:00 PM, 3:30 PM–5:30 PM, 8:30 PM–9:30 PM · Fri unavailable · Sat 11:30 AM–2:30 PM · Sun 11:30 AM–1:00 PM";

// Read per request (the schedule itself is cached), so a change on the admin Schedule page shows here.
async function HoursFromDatabase() {
  await connection();
  try {
    return hoursNote(await getScheduleDays());
  } catch (error) {
    console.error("Working hours could not be read", error);
    return STARTING_HOURS;
  }
}

// The consultation hours as a sentence, for the top bar, footer and contact page.
export function WorkingHours() {
  return (
    <Suspense fallback={STARTING_HOURS}>
      <HoursFromDatabase />
    </Suspense>
  );
}
