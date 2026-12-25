"use client";

import { useQuery } from "@tanstack/react-query";
import { LeadsPage } from "@/components/admin/leads/LeadsPage";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeads } from "@/services/admin/leadsService";
import { fetchBookingConfig } from "@/services/appointment/bookingService";
import { ageLimits } from "@/utils/appointment/questionnaire";

export default function AdminLeadsPage() {
  const leads = useQuery({ queryKey: QUERY_KEYS.LEADS, queryFn: fetchLeads });
  const config = useQuery({ queryKey: QUERY_KEYS.BOOKING_CONFIG, queryFn: fetchBookingConfig });
  const queries = [leads, config];

  const failed = queries.find((query) => query.isLoadingError);
  if (failed) return <ErrorState error={failed.error} retry={failed.refetch} />;
  if (queries.some((query) => query.isPending)) return <LoadingState className="min-h-[60dvh]" />;
  return <LeadsPage leads={leads.data} ages={ageLimits(config.data.questions)} />;
}
