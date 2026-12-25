import { format, parseISO } from "date-fns";
import { Users } from "lucide-react";
import Link from "next/link";
import { AdminCard, AdminCardHeader } from "@/features/admin/components/AdminCard";
import { ViewAllLink } from "@/features/admin/components/dashboard/ViewAllLink";
import { Avatar } from "@/components/shared/Avatar";
import { EmptyState } from "@/components/shared/EmptyState";
import { ADMIN_ROUTES, adminLeadPath } from "@/constants/routes";
import type { RecentLead } from "@/features/admin/types/dashboard";

export function RecentLeads({ leads }: { leads: RecentLead[] }) {
  return (
    <AdminCard>
      <AdminCardHeader icon={<Users className="size-4" />} tone="coral" title="Recent leads" action={<ViewAllLink href={ADMIN_ROUTES.leads} />} />
      {leads.length === 0 ? (
        <EmptyState size="sm" image="leads" title="No leads yet" description="New bookings and leads you add show up here." />
      ) : null}
      <ul className="divide-y divide-border">
        {leads.map((lead) => (
          <li key={lead.id}>
            <Link
              href={adminLeadPath(lead.id)}
              className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3.5 transition-[background-color,translate] duration-300 hover:translate-x-0.5 hover:bg-background"
            >
              <Avatar name={lead.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{lead.name}</p>
                <p className="truncate text-sm text-muted-foreground">
                  Last appointment • {lead.lastAppointment ? format(parseISO(lead.lastAppointment), "MMM d, yyyy") : "No appointments yet"}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}
