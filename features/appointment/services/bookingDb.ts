import "server-only";
import type { BookingInput } from "@/features/appointment/types/booking";
import type { BookingSettings, OccupiedSlot, SlotSource } from "@/features/appointment/types/slots";
import { getBookingSettings, getWeeklyHours } from "@/features/appointment/services/bookingConfig";
import { addDays, todayIst } from "@/features/appointment/utils/time";
import { db } from "@/services/database";

// Every step that takes a slot waits for this database lock first, so two visitors can never pass
// the "is it free?" check at the same moment.
export const BOOKING_LOCK = 7301;

// Slots taken from today to the end of the booking window: booked appointments
// (not cancelled) and payment holds that have not run out.
async function occupiedSlots(days: number): Promise<OccupiedSlot[]> {
  const from = todayIst();
  const to = addDays(from, days);
  const rows = await db()`
    select to_char(date, 'YYYY-MM-DD') as date, to_char(time, 'HH24:MI') as time
    from er_appointments where status <> 'cancelled' and date between ${from}::date and ${to}::date
    union all
    select to_char(date, 'YYYY-MM-DD') as date, to_char(time, 'HH24:MI') as time
    from er_slot_holds where expires_at > now() and date between ${from}::date and ${to}::date`;
  return rows as OccupiedSlot[];
}

// Everything the customer-side slot rules need, fresh from the database.
export async function slotSource(): Promise<SlotSource> {
  const [weekly, settings] = await Promise.all([getWeeklyHours(), getBookingSettings()]);
  const [occupied, hidden] = await Promise.all([occupiedSlots(settings.bookingDaysAhead), hiddenSlots()]);
  return { weekly, settings, occupied, hidden };
}

// Start times the admin hid, from today on.
async function hiddenSlots(): Promise<OccupiedSlot[]> {
  const rows = await db()`
    select to_char(date, 'YYYY-MM-DD') as date, to_char(time, 'HH24:MI') as time
    from er_hidden_slots where date >= ${todayIst()}::date`;
  return rows as OccupiedSlot[];
}

// Holds the slot while the customer pays. Null when a booking or another hold already uses it.
// Holds older than a week are removed here, because they contain customer details.
export async function createHold(date: string, time: string, settings: BookingSettings): Promise<string | null> {
  const sql = db();
  const block = settings.blockMinutes * 60;
  const [, , rows] = await sql.transaction([
    sql`select pg_advisory_xact_lock(${BOOKING_LOCK})`,
    sql`delete from er_slot_holds where expires_at < now() - interval '7 days'`,
    sql`
      insert into er_slot_holds (date, time, expires_at)
      select ${date}::date, ${time}::time, now() + make_interval(mins => ${settings.holdMinutes}::int)
      where not exists (
        select 1 from er_appointments where date = ${date}::date and status <> 'cancelled'
          and abs(extract(epoch from time - ${time}::time)) < ${block}::int
      ) and not exists (
        select 1 from er_slot_holds where date = ${date}::date and expires_at > now()
          and abs(extract(epoch from time - ${time}::time)) < ${block}::int
      )
      returning id`,
  ]);
  if (rows.length === 0) return null;
  return String(rows[0].id);
}

// Keeps the Razorpay order and the customer's details with the hold. Paying confirms this booking.
export async function attachOrder(holdId: string, orderId: string, booking: BookingInput) {
  await db()`update er_slot_holds set order_id = ${orderId}, booking = ${JSON.stringify(booking)}::jsonb where id = ${holdId}`;
}

// The booking a Razorpay order pays for, or null. Found even after the hold was released or ran
// out, because a payment can finish late.
export async function bookingForOrder(orderId: string): Promise<BookingInput | null> {
  const [row] = await db()`select booking from er_slot_holds where order_id = ${orderId}`;
  return row?.booking ?? null;
}

// Frees the slot at once. The row stays for a late payment (bookingForOrder).
export async function releaseHold(id: string) {
  await db()`update er_slot_holds set expires_at = now() where id = ${id} and expires_at > now()`;
}

// Removes an order's hold once its payment is dealt with. True for the first call only.
export async function deleteHold(orderId: string): Promise<boolean> {
  const rows = await db()`delete from er_slot_holds where order_id = ${orderId} returning id`;
  return rows.length > 0;
}
