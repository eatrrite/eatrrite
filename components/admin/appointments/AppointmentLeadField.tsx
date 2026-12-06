"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Lead } from "@/types/lead";

type AppointmentLeadFieldProps = {
  leadId: string;
  leads: Lead[];
  onChange: (leadId: string) => void;
};

// "Female · 34 years", or a note that the lead has no age and gender yet.
function leadDetails(lead: Lead): string {
  const age = lead.age ? `${lead.age} years` : "age and gender not added yet";
  return [lead.gender, age].filter(Boolean).join(" · ");
}

// Who the appointment is for, with the lead's phone beside each name.
export function AppointmentLeadField({ leadId, leads, onChange }: AppointmentLeadFieldProps) {
  const lead = leads.find((item) => item.id === leadId);

  return (
    <div className="space-y-2 sm:col-span-2">
      <Label>Lead</Label>
      <Select
        value={leadId || null}
        onValueChange={(next) => {
          if (next) onChange(next);
        }}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Choose who this is for">
            {lead?.name ?? "Choose who this is for"}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {leads.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              {item.name}
              <span className="ml-2 text-xs text-muted-foreground">{item.phone}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {lead ? (
        <p className="m-0 text-xs text-muted-foreground">
          {leadDetails(lead)} · their details are reused in the questionnaire.
        </p>
      ) : null}
    </div>
  );
}
