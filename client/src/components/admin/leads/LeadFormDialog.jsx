"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormDialog } from "@/components/admin/FormDialog";
import { SelectField } from "@/components/shared/form/SelectField";
import { TextField } from "@/components/shared/form/TextField";
import { createLead, updateLead } from "@/services/admin/leadsService";
import { showToast } from "@/utils/shared/showToast";

const GENDERS = [
  { value: "Female", label: "Female" },
  { value: "Male", label: "Male" },
];

function startValues(lead) {
  if (!lead) return { name: "", phone: "" };
  const { name, phone, age, gender, profession, email, address } = lead;
  return { name, phone, age, gender, profession, email, address };
}

// Add or edit a lead. Only the name and phone are required; the server checks everything again.
export function LeadFormDialog({ lead, ages, onClose, onSaved }) {
  const [values, setValues] = useState(() => startValues(lead));
  const queryClient = useQueryClient();

  function change(changes) {
    setValues({ ...values, ...changes });
  }

  const saveLead = useMutation({
    mutationFn: () => (lead ? updateLead(lead.id, values) : createLead(values)),
    onMutate: () => showToast("pending", "Saving…"),
    onSuccess: async ({ id }, _values, toastId) => {
      await queryClient.invalidateQueries();
      showToast("success", "Lead saved", { id: toastId });
      onSaved(id);
      onClose();
    },
    onError: (error, _values, toastId) => showToast("error", "Lead not saved", { id: toastId, description: error.message }),
  });

  return (
    <FormDialog title={lead ? "Edit lead" : "Add lead"} submitLabel={lead ? "Save changes" : "Create"} saving={saveLead.isPending} onSubmit={() => saveLead.mutate()} onClose={onClose}>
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
