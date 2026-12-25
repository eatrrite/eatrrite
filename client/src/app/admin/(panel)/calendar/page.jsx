"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarPage } from "@/components/admin/calendar/CalendarPage";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchAppointments } from "@/services/admin/appointmentsService";
import { fetchLeads } from "@/services/admin/leadsService";
import { fetchHiddenSlots } from "@/services/admin/scheduleService";
import { fetchBookingConfig } from "@/services/appointment/bookingService";

export default function AdminCalendarPage() {
  const appointments = useQuery({ queryKey: QUERY_KEYS.APPOINTMENTS, queryFn: fetchAppointments });
  const leads = useQuery({ queryKey: QUERY_KEYS.LEADS, queryFn: fetchLeads });
  const hiddenSlots = useQuery({ queryKey: QUERY_KEYS.HIDDEN_SLOTS, queryFn: fetchHiddenSlots });
  const config = useQuery({ queryKey: QUERY_KEYS.BOOKING_CONFIG, queryFn: fetchBookingConfig });
  const queries = [appointments, leads, hiddenSlots, config];

  const failed = queries.find((query) => query.isLoadingError);
  if (failed) return <ErrorState error={failed.error} retry={failed.refetch} />;
  if (queries.some((query) => query.isPending)) return <LoadingState className="min-h-[60dvh]" />;
  return <CalendarPage appointments={appointments.data} leads={leads.data} hiddenSlots={hiddenSlots.data} config={config.data} />;
}
