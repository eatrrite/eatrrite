"use client";

import { useState } from "react";
import { FormDialog } from "@/features/admin/components/FormDialog";
import { SelectField } from "@/components/shared/form/SelectField";
import { TextField } from "@/components/shared/form/TextField";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { saveLeadAction } from "@/features/admin/services/leadActions";
import type { Lead, LeadGender, LeadInput } from "@/types/lead";

const GENDERS: { value: LeadGender; label: string }[] = [
  { value: "Female", label: "Female" },
  { value: "Male", label: "Male" },
];

export type AgeLimits = { min: number; max: number };

type LeadFormDialogProps = {
  /** The lead being edited; null when adding one. */
  lead: Lead | null;
  ages: AgeLimits;
  onClose: () => void;
  onSaved: (id: string) => void;
};

function startValues(lead: Lead | null): LeadInput {
  if (!lead) return { name: "", phone: "" };
  const { name, phone, age, gender, profession, email, address } = lead;
  return { name, phone, age, gender, profession, email, address };
}

// Add or edit a lead. Only the name and phone are required; the server checks everything again.
export function LeadFormDialog({ lead, ages, onClose, onSaved }: LeadFormDialogProps) {
  const [values, setValues] = useState(() => startValues(lead));
  const { saving, save } = useAdminSave();

  function change(changes: Partial<LeadInput>) {
    setValues({ ...values, ...changes });
  }

  async function submit() {
    const saved = await save(() => saveLeadAction(values, lead?.id), { done: "Lead saved", failed: "Lead not saved" });
    if (!saved) return;
    onSaved(saved.id);
    onClose();
  }

  return (
    <FormDialog title={lead ? "Edit lead" : "Add lead"} submitLabel={lead ? "Save changes" : "Create"} saving={saving} onSubmit={submit} onClose={onClose}>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField id="lead-name" label="Full name" className="sm:col-span-2" required value={values.name} onChange={(event) => change({ name: event.target.value })} />
        <TextField id="lead-phone" label="Phone" required value={values.phone} onChange={(event) => change({ phone: event.target.value })} />
        <TextField
          id="lead-age"
          label="Age (optional)"
          type="number"
          min={ages.min}
          max={ages.max}
          value={values.age ?? ""}
          onChange={(event) => change({ age: event.target.value ? Number(event.target.value) : undefined })}
        />
        <SelectField id="lead-gender" label="Gender (optional)" placeholder="Not given" options={GENDERS} value={values.gender ?? ""} onChange={(gender) => change({ gender })} />
        <TextField id="lead-profession" label="Profession (optional)" value={values.profession ?? ""} onChange={(event) => change({ profession: event.target.value })} />
        <TextField id="lead-email" label="Email (optional)" type="email" value={values.email ?? ""} onChange={(event) => change({ email: event.target.value })} />
        <TextField id="lead-address" label="Address (optional)" className="sm:col-span-2" value={values.address ?? ""} onChange={(event) => change({ address: event.target.value })} />
      </div>
    </FormDialog>
  );
}
