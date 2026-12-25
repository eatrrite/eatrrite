import { parseISO } from "date-fns";
import { adminNow, isInDateRange, matchesDatePreset } from "@/utils/admin/dates";

// The Leads list: filtering and order.

// A lead with no age (website bookings) only shows under "All ages".
function matchesAgeFilter(age, filter) {
  if (filter === "all") return true;
  if (!age) return false;
  if (filter === "under18") return age < 18;
  if (filter === "18-30") return age >= 18 && age <= 30;
  if (filter === "31-45") return age >= 31 && age <= 45;
  return age >= 46;
}

// Newest added first by default, or oldest first.
function sortLeads(items, sort) {
  if (sort === "oldest") return [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// True when the search text is in the name, phone or profession.
function matchesQuery(lead, query) {
  if (!query) return true;
  if (lead.name.toLowerCase().includes(query)) return true;
  if (lead.phone.toLowerCase().includes(query)) return true;
  return lead.profession?.toLowerCase().includes(query) ?? false;
}

export function filterLeads(leads, filters) {
  const query = filters.query.trim().toLowerCase();
  const reference = parseISO(adminNow());
  const shown = leads.filter((lead) => {
    if (!matchesAgeFilter(lead.age, filters.age)) return false;
    if (!matchesDatePreset(lead.createdAt, filters.date, reference)) return false;
    if (!isInDateRange(lead.createdAt, filters.dateRange)) return false;
    return matchesQuery(lead, query);
  });
  return sortLeads(shown, filters.sort);
}
