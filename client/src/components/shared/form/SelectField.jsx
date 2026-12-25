"use client";

import { Field } from "@/components/shared/form/Field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// A labelled dropdown.
export function SelectField({ id, label, options, value, onChange, placeholder, hint, disabled, className }) {
  function choose(next) {
    if (next) onChange(next);
  }

  return (
    <Field id={id} label={label} hint={hint} className={className}>
      <Select items={options} value={value || null} onValueChange={choose} disabled={disabled}>
        <SelectTrigger id={id} className="w-full min-w-0">
          <SelectValue placeholder={placeholder} className="block min-w-0 truncate" />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className="whitespace-normal">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
