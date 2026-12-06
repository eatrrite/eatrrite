"use client";

import { EmptyState } from "@/components/shared/EmptyState";
import { useMemo } from "react";
import { ListPagination } from "@/components/admin/ListPagination";
import { usePagination } from "@/features/admin/hooks/usePagination";
import Link from "next/link";
import { ADMIN_ROUTES, adminAppointmentPath } from "@/constants/routes";
import { CalendarDays } from "lucide-react";
import { DashboardAvatar } from "@/components/admin/dashboard/DashboardAvatar";
import {
  DashboardCard,
  DashboardCardHeader,
} from "@/components/admin/dashboard/DashboardCard";
import { DashboardStatusBadge } from "@/components/admin/dashboard/DashboardStatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { todayIst } from "@/features/appointment/utils/time";
import { useAdminStore } from "@/features/admin/stores/useAdminStore";
import { buildTodayAppointments } from "@/features/admin/utils/dashboard";
import { formatTimeLabel } from "@/features/admin/utils/dates";
import { cn } from "cn";

export function TodayAppointments() {
  const appointments = useAdminStore((s) => s.appointments);
  const getLead = useAdminStore((s) => s.getLead);
  const rows = useMemo(
    () =>
      buildTodayAppointments(
        appointments,
        (id) => getLead(id)?.name ?? "Unknown",
        todayIst(),
      ),
    [appointments, getLead],
  );
  const { page, pageCount, pageItems, setPage } = usePagination(rows, 5);

  return (
    <DashboardCard>
      <DashboardCardHeader
        icon={<CalendarDays className="size-4" />}
        title="Today's Appointments"
        action={
          <Link
            href={ADMIN_ROUTES.appointments}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-full",
            )}
          >
            View all
          </Link>
        }
      />
      {rows.length === 0 ? (
        <EmptyState size="sm" image="today" title="Nothing booked today" description="Today's consultations will be listed here." />
      ) : null}
      <ul className="divide-y divide-border">
        {pageItems.map((appointment) => (
          <li key={appointment.id}>
            <Link
              href={adminAppointmentPath(appointment.id)}
              className="flex items-center gap-2.5 py-3 -mx-2 rounded-xl px-2 transition-[background-color,translate] duration-300 hover:translate-x-0.5 hover:bg-background sm:gap-3"
            >
              <span className="w-[4.25rem] shrink-0 text-sm sm:w-20 text-muted-foreground tabular-nums">
                {formatTimeLabel(appointment.time)}
              </span>
              {/* No room for the avatar on phones: the name matters more. */}
              <span className="hidden sm:block">
                <DashboardAvatar name={appointment.leadName} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {appointment.leadName}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {appointment.service}
                </p>
              </div>
              <DashboardStatusBadge status={appointment.status} />
            </Link>
          </li>
        ))}
      </ul>
      <ListPagination className="mt-3" page={page} pageCount={pageCount} onPageChange={setPage} />
    </DashboardCard>
  );
}
