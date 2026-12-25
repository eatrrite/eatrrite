import { FilterSelect } from "@/features/admin/components/forms/FilterSelect";
import { TableSearchInput } from "@/features/admin/components/TableSearchInput";
import { DateFilter } from "@/components/shared/DateFilter";
import {
  APPOINTMENT_DATE_FILTER_OPTIONS,
  APPOINTMENT_PAYMENT_FILTER_OPTIONS,
  APPOINTMENT_SORT_OPTIONS,
  APPOINTMENT_STATUS_FILTER_OPTIONS,
} from "@/features/admin/constants/appointments";
import type { AppointmentListFilters } from "@/features/admin/types/appointments";

const FILTER_CLASS = "flex-1 sm:w-auto sm:flex-none";

type AppointmentsToolbarProps = {
  filters: AppointmentListFilters;
  onChange: (next: AppointmentListFilters) => void;
};

// Search and filters for the Appointments list.
export function AppointmentsToolbar({ filters, onChange }: AppointmentsToolbarProps) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <TableSearchInput noun="appointments" value={filters.query} onChange={(query) => onChange({ ...filters, query })} />
      <DateFilter
        label="Appointment date"
        presets={APPOINTMENT_DATE_FILTER_OPTIONS}
        preset={filters.date}
        range={filters.dateRange}
        onPreset={(date) => onChange({ ...filters, date, dateRange: undefined })}
        onRange={(dateRange) => onChange({ ...filters, date: "all", dateRange })}
      />
      <FilterSelect
        label="Status"
        value={filters.status}
        options={APPOINTMENT_STATUS_FILTER_OPTIONS}
        className={FILTER_CLASS}
        onChange={(status) => onChange({ ...filters, status })}
      />
      <FilterSelect
        label="Payment"
        value={filters.payment}
        options={APPOINTMENT_PAYMENT_FILTER_OPTIONS}
        className={FILTER_CLASS}
        onChange={(payment) => onChange({ ...filters, payment })}
      />
      <FilterSelect
        label="Sort"
        value={filters.sort}
        options={APPOINTMENT_SORT_OPTIONS}
        className={FILTER_CLASS}
        onChange={(sort) => onChange({ ...filters, sort })}
      />
    </div>
  );
}
