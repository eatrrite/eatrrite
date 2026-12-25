"use client";

import { useQuery } from "@tanstack/react-query";
import { SchedulePage } from "@/components/admin/schedule/SchedulePage";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchBookingConfig } from "@/services/appointment/bookingService";

export default function AdminSchedulePage() {
  // The page edits its own copy of the hours, so it starts only from hours that were just loaded.
  const config = useQuery({ queryKey: QUERY_KEYS.BOOKING_CONFIG, queryFn: fetchBookingConfig });

  if (config.isLoadingError) return <ErrorState error={config.error} retry={config.refetch} />;
  if (!config.isFetchedAfterMount) return <LoadingState className="min-h-[60dvh]" />;
  return <SchedulePage savedDays={config.data.days} />;
}
