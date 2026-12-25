import { FilterSelect } from "@/components/admin/forms/FilterSelect";
import { DateRangePicker } from "@/components/shared/DateRangePicker";
import { DASHBOARD_RANGE_OPTIONS, DASHBOARD_STATUS_OPTIONS } from "@/features/admin/constants/dashboard";
import type { DashboardFilters } from "@/features/admin/types/dashboard";

const FILTER_CLASS = "w-full min-w-0 sm:w-auto sm:min-w-[8.5rem]";

type DashboardFiltersBarProps = {
  filters: DashboardFilters;
  onChange: (next: DashboardFilters) => void;
};

// Status and dates for the dashboard's totals. Picked dates win over the time filter.
export function DashboardFiltersBar({ filters, onChange }: DashboardFiltersBarProps) {
  return (
    <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:max-w-full sm:shrink-0 sm:items-center">
      <FilterSelect
        label="Status"
        value={filters.status}
        options={DASHBOARD_STATUS_OPTIONS}
        className={FILTER_CLASS}
        onChange={(status) => onChange({ ...filters, status })}
      />
      <FilterSelect
        label="Time"
        value={filters.range}
        options={DASHBOARD_RANGE_OPTIONS}
        className={FILTER_CLASS}
        onChange={(range) => onChange({ ...filters, range, dateRange: undefined })}
      />
      <DateRangePicker
        className="col-span-2 sm:col-span-1"
        value={filters.dateRange}
        onChange={(dateRange) => onChange({ ...filters, dateRange })}
      />
    </div>
  );
}
