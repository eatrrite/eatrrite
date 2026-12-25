"use client";

import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { AdminCard, AdminCardHeader } from "@/features/admin/components/AdminCard";
import { AppointmentStatusBadge } from "@/features/admin/components/appointments/AppointmentStatusBadge";
import { ViewAllLink } from "@/features/admin/components/dashboard/ViewAllLink";
import { ListPagination } from "@/features/admin/components/ListPagination";
import { Avatar } from "@/components/shared/Avatar";
import { EmptyState } from "@/components/shared/EmptyState";
import { ADMIN_ROUTES, adminAppointmentPath } from "@/constants/routes";
import { usePagination } from "@/features/admin/hooks/usePagination";
import { dayAgenda } from "@/features/admin/utils/dashboard";
import type { Appointment } from "@/types/appointment";
import { formatTime, todayIst } from "@/utils/dateTime";

const PAGE_SIZE = 5;

export function TodayAppointments({ appointments }: { appointments: Appointment[] }) {
  const rows = dayAgenda(appointments, todayIst());
  const { page, pageCount, pageItems, setPage } = usePagination(rows, PAGE_SIZE);

  return (
    <AdminCard>
      <AdminCardHeader icon={<CalendarDays className="size-4" />} title="Today's Appointments" action={<ViewAllLink href={ADMIN_ROUTES.appointments} />} />
      {rows.length === 0 ? (
        <EmptyState size="sm" image="today" title="Nothing booked today" description="Today's consultations will be listed here." />
      ) : null}
      <ul className="divide-y divide-border">
        {pageItems.map((item) => (
          <li key={item.id}>
            <Link
              href={adminAppointmentPath(item.id)}
              className="-mx-2 flex items-center gap-2.5 rounded-xl px-2 py-3 transition-[background-color,translate] duration-300 hover:translate-x-0.5 hover:bg-background sm:gap-3"
            >
              <span className="w-[4.25rem] shrink-0 text-sm text-muted-foreground tabular-nums sm:w-20">{formatTime(item.time)}</span>
              {/* No room for the avatar on phones: the name matters more. */}
              <span className="hidden sm:block">
                <Avatar name={item.leadName} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{item.leadName}</p>
                <p className="truncate text-sm text-muted-foreground">{item.service}</p>
              </div>
              <AppointmentStatusBadge status={item.status} />
            </Link>
          </li>
        ))}
      </ul>
      <ListPagination className="mt-3" page={page} pageCount={pageCount} onPageChange={setPage} />
    </AdminCard>
  );
}
