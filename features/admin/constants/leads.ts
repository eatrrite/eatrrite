import type { LeadListFilters, LeadAgeFilter } from "@/features/admin/types/leads";

// Choices on the Leads list.

export const LEAD_AGE_FILTER_OPTIONS: { value: LeadAgeFilter; label: string }[] = [
  { value: "all", label: "All ages" },
  { value: "under18", label: "Under 18" },
  { value: "18-30", label: "18 – 30" },
  { value: "31-45", label: "31 – 45" },
  { value: "46plus", label: "46+" },
];

/** Order of the Leads list, by the day the lead was added. */
export const LEAD_SORT_OPTIONS = [
  { value: "newest", label: "Newest first", short: "Sort: Newest first" },
  { value: "oldest", label: "Oldest first", short: "Sort: Oldest first" },
] as const;

// The list as it opens: everything, newest first.
export const LEAD_LIST_DEFAULT_FILTERS: LeadListFilters = {
  query: "",
  age: "all",
  date: "all",
  sort: "newest",
};
