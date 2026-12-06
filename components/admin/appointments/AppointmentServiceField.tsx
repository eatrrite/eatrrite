"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminStore } from "@/features/admin/stores/useAdminStore";

type AppointmentServiceFieldProps = {
  service: string;
  onChange: (service: string) => void;
};

// The service the consultation is for, from er_services.
export function AppointmentServiceField({ service, onChange }: AppointmentServiceFieldProps) {
  const services = useAdminStore((s) => s.services);

  return (
    <div className="space-y-2 sm:col-span-2">
      <Label>Service</Label>
      <Select
        items={services.map((item) => ({ label: item, value: item }))}
        value={service || null}
        onValueChange={(next) => {
          if (next) onChange(next);
        }}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select a service">
            {service || "Select a service"}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {services.map((item) => (
            <SelectItem key={item} value={item} className="whitespace-normal">
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
