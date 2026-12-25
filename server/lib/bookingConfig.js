import { WEEKDAYS } from "../utils/hours";
import { pool } from "./db";

// The booking rules an admin can change: the settings, weekly hours, services and questions

export async function getBookingSettings() {
  const { rows } = await pool.query(
    `SELECT meeting_minutes AS "meetingMinutes", prep_minutes AS "prepMinutes",
       meeting_minutes + prep_minutes AS "blockMinutes", start_step_minutes AS "startStepMinutes",
       hold_minutes AS "holdMinutes", booking_days_ahead AS "bookingDaysAhead", fee_rupees AS "feeRupees"
     FROM er_settings WHERE id`,
  );
  return rows[0];
}

// One entry per weekday, Monday first. A weekday with no hours is closed
export async function getScheduleDays() {
  const { rows } = await pool.query(
    `SELECT id, weekday, to_char(start_time, 'HH24:MI') AS "openTime", to_char(end_time, 'HH24:MI') AS "closeTime"
     FROM er_schedule_slots ORDER BY start_time`,
  );
  return WEEKDAYS.map((day) => {
    const windows = rows
      .filter((row) => row.weekday === day)
      .map(({ id, openTime, closeTime }) => ({ id, openTime, closeTime }));
    return { day, isOpen: windows.length > 0, windows };
  });
}

export async function getServices() {
  const { rows } = await pool.query("SELECT name FROM er_services ORDER BY position, name");
  return rows.map((row) => row.name);
}

export async function getQuestions() {
  const { rows } = await pool.query(
    `SELECT key, label, type, required, options, groups, min_value AS min, max_value AS max
     FROM er_questions ORDER BY position`,
  );
  return rows;
}
