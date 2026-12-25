import { FilterSelect } from "@/features/admin/components/forms/FilterSelect";
import { TableSearchInput } from "@/features/admin/components/TableSearchInput";
import { DateFilter } from "@/components/shared/DateFilter";
import { APPOINTMENT_DATE_FILTER_OPTIONS } from "@/features/admin/constants/appointments";
import { LEAD_AGE_FILTER_OPTIONS, LEAD_SORT_OPTIONS } from "@/features/admin/constants/leads";
import type { LeadListFilters } from "@/features/admin/types/leads";

const FILTER_CLASS = "flex-1 sm:w-auto sm:flex-none";

type LeadsToolbarProps = {
  filters: LeadListFilters;
  onChange: (next: LeadListFilters) => void;
};

// Search and filters for the Leads list.
export function LeadsToolbar({ filters, onChange }: LeadsToolbarProps) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <TableSearchInput noun="leads" value={filters.query} onChange={(query) => onChange({ ...filters, query })} />
      <FilterSelect
        label="Age"
        value={filters.age}
        options={LEAD_AGE_FILTER_OPTIONS}
        className={`${FILTER_CLASS} min-w-[7.5rem]`}
        onChange={(age) => onChange({ ...filters, age })}
      />
      <DateFilter
        label="Date added"
        presets={APPOINTMENT_DATE_FILTER_OPTIONS}
        preset={filters.date}
        range={filters.dateRange}
        onPreset={(date) => onChange({ ...filters, date, dateRange: undefined })}
        onRange={(dateRange) => onChange({ ...filters, date: "all", dateRange })}
      />
      <FilterSelect
        label="Sort"
        value={filters.sort}
        options={LEAD_SORT_OPTIONS}
        className={FILTER_CLASS}
        onChange={(sort) => onChange({ ...filters, sort })}
      />
    </div>
  );
}
