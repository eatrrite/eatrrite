"use server";

import { refresh } from "next/cache";
import { assertAdmin } from "@/features/auth/services/session";
import { db } from "@/services/database";
import { attempt, UserError, type ActionResult } from "@/utils/actionResult";
import { cleanText, isUuid } from "@/utils/validate";
import { todayIst } from "@/utils/dateTime";

const MAX_LABEL = 200;

function checkLabel(value: string): string {
  const label = cleanText(value);
  if (!label) throw new UserError("Write what needs doing.");
  if (label.length > MAX_LABEL) throw new UserError(`Keep the to-do under ${MAX_LABEL} characters.`);
  return label;
}

function checkId(id: string) {
  if (!isUuid(id)) throw new UserError("This to-do could not be found.");
}

// The dashboard to-do list. Each action checks the session first; refresh() then reloads the page's data.

// A new to-do belongs to the day it is added on (India time).
export async function addTodoAction(label: string): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    await db()`insert into er_todos (label, date) values (${checkLabel(label)}, ${todayIst()}::date)`;
    refresh();
    return {};
  }, "Could not add the to-do.");
}

export async function updateTodoAction(id: string, label: string): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    checkId(id);
    await db()`update er_todos set label = ${checkLabel(label)} where id = ${id}`;
    refresh();
    return {};
  }, "Could not update the to-do.");
}

export async function setTodoDoneAction(id: string, done: boolean): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    checkId(id);
    await db()`update er_todos set done = ${done} where id = ${id}`;
    refresh();
    return {};
  }, "Could not update the to-do.");
}

export async function deleteTodoAction(id: string): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    checkId(id);
    await db()`delete from er_todos where id = ${id}`;
    refresh();
    return {};
  }, "Could not delete the to-do.");
}
