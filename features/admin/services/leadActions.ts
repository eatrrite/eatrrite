"use server";

import { refresh } from "next/cache";
import { checkLead } from "@/features/admin/utils/checkLead";
import { getQuestions } from "@/features/appointment/services/bookingConfig";
import { ageLimits } from "@/features/appointment/utils/questionnaire";
import { assertAdmin } from "@/features/auth/services/session";
import { db } from "@/services/database";
import type { LeadInput } from "@/types/lead";
import { attempt, UserError, type ActionResult } from "@/utils/actionResult";
import { cleanIds } from "@/features/admin/utils/cleanIds";
import { isUuid } from "@/utils/validate";

// Leads. Each action checks the session first; refresh() then reloads the page's data.

async function addLead(lead: LeadInput): Promise<string> {
  const [row] = await db()`
    insert into er_leads (name, phone, email, age, gender, profession, address)
    values (${lead.name}, ${lead.phone}, ${lead.email ?? null}, ${lead.age ?? null},
            ${lead.gender ?? null}, ${lead.profession ?? null}, ${lead.address ?? null})
    returning id`;
  return row.id;
}

async function updateLead(id: string, lead: LeadInput): Promise<string> {
  if (!isUuid(id)) throw new UserError("This lead could not be found.");
  const [row] = await db()`
    update er_leads set name = ${lead.name}, phone = ${lead.phone}, email = ${lead.email ?? null}, age = ${lead.age ?? null},
      gender = ${lead.gender ?? null}, profession = ${lead.profession ?? null}, address = ${lead.address ?? null}
    where id = ${id} returning id`;
  if (!row) throw new UserError("This lead was deleted. Close the form and add it again.");
  return row.id;
}

// Adds a lead, or changes the one with this id. Returns the lead's id.
export async function saveLeadAction(input: LeadInput, id?: string): Promise<ActionResult<{ id: string }>> {
  return attempt(async () => {
    await assertAdmin();
    const checked = checkLead(input, ageLimits(await getQuestions()));
    if (!checked.ok) throw new UserError(checked.error);
    const savedId = id ? await updateLead(id, checked.data) : await addLead(checked.data);
    refresh();
    return { id: savedId };
  }, "Could not save the lead.");
}

// The database removes each lead's appointments with it (on delete cascade).
export async function deleteLeadsAction(ids: string[]): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    await db()`delete from er_leads where id = any(${cleanIds(ids)}::uuid[])`;
    refresh();
    return {};
  }, "Could not delete the leads.");
}
