"use server";

import { assertAdmin } from "@/features/auth/services/session";
import { db } from "@/services/database";
import type { Todo } from "@/features/admin/types/todos";
import { attempt, UserError, type ActionResult } from "@/utils/actionResult";
import { cleanText } from "@/utils/validate";
import { isValidDate } from "@/features/appointment/utils/time";

const MAX_LABEL = 200;

function checkLabel(value: string): string {
  const label = cleanText(value);
  if (!label) throw new UserError("Write what needs doing.");
  if (label.length > MAX_LABEL) throw new UserError(`Keep the to-do under ${MAX_LABEL} characters.`);
  return label;
}

// The dashboard to-do list. Each action checks the session first.
export async function addTodoAction(todo: Todo): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    const label = checkLabel(todo.label);
    if (!isValidDate(todo.date)) throw new UserError("Choose a valid date.");
    await db()`insert into er_todos (id, label, done, date) values (${todo.id}, ${label}, ${todo.done}, ${todo.date}::date)`;
    return {};
  }, "Could not add the to-do.");
}

export async function updateTodoAction(id: string, label: string): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    await db()`update er_todos set label = ${checkLabel(label)} where id = ${id}`;
    return {};
  }, "Could not update the to-do.");
}

export async function setTodoDoneAction(id: string, done: boolean): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    await db()`update er_todos set done = ${done} where id = ${id}`;
    return {};
  }, "Could not update the to-do.");
}

export async function deleteTodoAction(id: string): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    await db()`delete from er_todos where id = ${id}`;
    return {};
  }, "Could not delete the to-do.");
}
