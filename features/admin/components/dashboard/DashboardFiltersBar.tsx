import { FilterSelect } from "@/features/admin/components/forms/FilterSelect";
import { DateFilter } from "@/components/shared/DateFilter";
import { DASHBOARD_RANGE_OPTIONS, DASHBOARD_STATUS_OPTIONS } from "@/features/admin/constants/dashboard";
import type { DashboardFilters } from "@/features/admin/types/dashboard";

type DashboardFiltersBarProps = {
  filters: DashboardFilters;
  onChange: (next: DashboardFilters) => void;
};

// Status and dates for the dashboard's totals.
export function DashboardFiltersBar({ filters, onChange }: DashboardFiltersBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterSelect label="Status" value={filters.status} options={DASHBOARD_STATUS_OPTIONS} onChange={(status) => onChange({ ...filters, status })} />
      <DateFilter
        label="Time"
        presets={DASHBOARD_RANGE_OPTIONS}
        preset={filters.range}
        range={filters.dateRange}
        onPreset={(range) => onChange({ ...filters, range, dateRange: undefined })}
        onRange={(dateRange) => onChange({ ...filters, dateRange })}
      />
    </div>
  );
}
