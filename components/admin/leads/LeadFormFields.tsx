"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminStore } from "@/features/admin/stores/useAdminStore";
import { ageLimits } from "@/features/appointment/utils/questionnaire";
import type { LeadGender, LeadInput } from "@/types/lead";

const GENDERS: LeadGender[] = ["Female", "Male"];

type LeadFormFieldsProps = {
  value: LeadInput;
  onChange: (next: LeadInput) => void;
};

export function LeadFormFields({ value, onChange }: LeadFormFieldsProps) {
  const { min, max } = ageLimits(useAdminStore((state) => state.questions));
  const set = <K extends keyof LeadInput>(key: K, next: LeadInput[K]) =>
    onChange({ ...value, [key]: next });

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="lead-name">Full name</Label>
        <Input
          id="lead-name"
          value={value.name}
          onChange={(e) => set("name", e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="lead-phone">Phone</Label>
        <Input
          id="lead-phone"
          value={value.phone}
          onChange={(e) => set("phone", e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="lead-age">Age (optional)</Label>
        <Input
          id="lead-age"
          type="number"
          min={min}
          max={max}
          value={value.age ?? ""}
          onChange={(e) => set("age", e.target.value ? Number(e.target.value) : undefined)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="lead-gender">Gender (optional)</Label>
        <Select
          value={value.gender ?? null}
          onValueChange={(gender) => {
            if (gender) set("gender", gender as LeadGender);
          }}
        >
          <SelectTrigger id="lead-gender" className="w-full">
            <SelectValue placeholder="Not given" />
          </SelectTrigger>
          <SelectContent>
            {GENDERS.map((gender) => (
              <SelectItem key={gender} value={gender}>
                {gender}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="lead-profession">Profession (optional)</Label>
        <Input
          id="lead-profession"
          value={value.profession ?? ""}
          onChange={(e) => set("profession", e.target.value || undefined)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="lead-email">Email (optional)</Label>
        <Input
          id="lead-email"
          type="email"
          value={value.email ?? ""}
          onChange={(e) => set("email", e.target.value || undefined)}
        />
      </div>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="lead-address">Address (optional)</Label>
        <Input
          id="lead-address"
          value={value.address ?? ""}
          onChange={(e) => set("address", e.target.value || undefined)}
        />
      </div>
    </div>
  );
}
