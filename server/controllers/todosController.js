import { pool } from "../lib/db";
import { cleanText, isUuid } from "../utils/validate";

const MAX_LABEL = 200;
const NOT_FOUND = "This to-do could not be found.";

// What is wrong with a to-do's text, or null
function labelMistake(label) {
  if (!label) return "Write what needs doing.";
  if (label.length > MAX_LABEL) return `Keep the to-do under ${MAX_LABEL} characters.`;
  return null;
}

// Get all to-dos, newest first
export async function getTodos(_req, res) {
  const { rows } = await pool.query("SELECT id, label, done, date FROM er_todos ORDER BY date DESC, created_at DESC");
  res.json(rows);
}

// Create a to-do. The database gives it today's date in India
export async function createTodo(req, res) {
  const label = cleanText(req.body.label);
  const mistake = labelMistake(label);
  if (mistake) return res.status(400).json({ error: mistake });

  await pool.query("INSERT INTO er_todos (label) VALUES ($1)", [label]);
  res.status(201).json({ success: true });
}

// Update a to-do's text
export async function updateTodo(req, res) {
  const { id } = req.params;
  const label = cleanText(req.body.label);
  const mistake = labelMistake(label);
  if (!isUuid(id)) return res.status(404).json({ error: NOT_FOUND });
  if (mistake) return res.status(400).json({ error: mistake });

  const { rows } = await pool.query("UPDATE er_todos SET label = $1 WHERE id = $2 RETURNING id", [label, id]);
  if (!rows.length) return res.status(404).json({ error: NOT_FOUND });
  res.json({ success: true });
}

// Tick or untick a to-do
export async function updateTodoDone(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) return res.status(404).json({ error: NOT_FOUND });

  const { rows } = await pool.query("UPDATE er_todos SET done = $1 WHERE id = $2 RETURNING id", [req.body.done, id]);
  if (!rows.length) return res.status(404).json({ error: NOT_FOUND });
  res.json({ success: true });
}

// Delete a to-do
export async function deleteTodo(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) return res.status(404).json({ error: NOT_FOUND });

  const { rows } = await pool.query("DELETE FROM er_todos WHERE id = $1 RETURNING id", [id]);
  if (!rows.length) return res.status(404).json({ error: NOT_FOUND });
  res.json({ success: true });
}
