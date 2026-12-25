import { randomUUID } from "node:crypto";

import { pool } from "../lib/db";
import { isValidDate } from "../utils/dateTime";
import { isWholeWeek, weekHasProblems } from "../utils/schedule";
import { cleanText, isUuid } from "../utils/validate";

// Replace the weekly hours. A closed day has no rows
export async function updateSchedule(req, res) {
  const { days } = req.body;
  if (!isWholeWeek(days)) return res.status(400).json({ error: "Choose the hours of all seven days." });
  if (weekHasProblems(days)) {
    return res.status(400).json({ error: "Some hours end before they start or overlap. Fix the highlighted times." });
  }

  const windows = days.filter((day) => day.isOpen).flatMap(({ day, windows }) => windows.map((item) => ({ ...item, day })));
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Two admins saving together wait for each other, so their hours never mix. Reading still works
    await client.query("LOCK TABLE er_schedule_slots IN SHARE ROW EXCLUSIVE MODE");
    await client.query("DELETE FROM er_schedule_slots");
    await client.query(
      `INSERT INTO er_schedule_slots (id, weekday, start_time, end_time)
       SELECT * FROM unnest($1::uuid[], $2::text[], $3::time[], $4::time[])`,
      [
        windows.map((item) => (isUuid(item.id) ? item.id : randomUUID())),
        windows.map((item) => item.day),
        windows.map((item) => item.openTime),
        windows.map((item) => item.closeTime),
      ],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  res.json({ success: true });
}

// Get the hidden start times from today on. Older ones no longer matter
export async function getHiddenSlots(_req, res) {
  const { rows } = await pool.query(
    `SELECT date, to_char(time, 'HH24:MI') AS time FROM er_hidden_slots
     WHERE date >= (now() AT TIME ZONE 'Asia/Kolkata')::date ORDER BY er_hidden_slots.date, er_hidden_slots.time`,
  );
  res.json(rows);
}

// Hide one start time on the website, or show it again
export async function updateHiddenSlot(req, res) {
  const { date, hidden } = req.body;
  const time = cleanText(req.body.time);
  if (!isValidDate(date) || !/^\d{2}:\d{2}$/.test(time)) {
    return res.status(400).json({ error: "Choose a valid date and time." });
  }

  const sql = hidden
    ? "INSERT INTO er_hidden_slots (date, time) VALUES ($1, $2) ON CONFLICT DO NOTHING"
    : "DELETE FROM er_hidden_slots WHERE date = $1 AND time = $2";
  await pool.query(sql, [date, time]);
  res.json({ success: true });
}
