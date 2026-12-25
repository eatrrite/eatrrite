"use client";

import { Clock3 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatTime } from "@/utils/dateTime";

type TimeSelectProps = {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  id?: string;
  placeholder?: string;
  /** Times to offer. */
  options: readonly string[];
};

export function TimeSelect({
  value,
  onChange,
  disabled,
  id,
  placeholder = "Select time",
  options,
}: TimeSelectProps) {
  return (
    <Select
      value={value || null}
      disabled={disabled}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <Clock3 className="size-3.5 text-muted-foreground" />
        <SelectValue placeholder={placeholder}>
          {value ? formatTime(value) : null}
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        {options.map((slot) => (
          <SelectItem key={slot} value={slot}>
            {formatTime(slot)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
