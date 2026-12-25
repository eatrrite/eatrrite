"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { ConfirmedBooking } from "@/components/appointment/confirmed/ConfirmedBooking";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { ROUTES } from "@/constants/routes/routes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchBooking, fetchBookingConfig } from "@/services/appointment/bookingService";
import { isUuid } from "@/utils/shared/validate";

// Reads the booking in the address (paid on the website, or added by the admin). An unknown or
// cancelled one goes back to the booking form.
export function ConfirmedPage() {
  const router = useRouter();
  const appointmentId = useSearchParams().get("appointmentId");
  const booking = useQuery({ queryKey: QUERY_KEYS.BOOKING(appointmentId), queryFn: () => fetchBooking(appointmentId), enabled: isUuid(appointmentId) });
  const isUnknown = !isUuid(appointmentId) || booking.error?.cause?.response?.status === 404;

  // The questionnaire is only shown until it is answered, so its questions load only then.
  const needsQuestions = Boolean(booking.data) && !booking.data.meetLink;
  const config = useQuery({ queryKey: QUERY_KEYS.BOOKING_CONFIG, queryFn: fetchBookingConfig, enabled: needsQuestions });

  useEffect(() => {
    if (isUnknown) router.replace(ROUTES.book);
  }, [isUnknown, router]);

  if (!isUnknown && booking.isLoadingError) return <ErrorState error={booking.error} retry={booking.refetch} />;
  if (needsQuestions && config.isLoadingError) return <ErrorState error={config.error} retry={config.refetch} />;
  if (isUnknown || !booking.data || (needsQuestions && !config.data)) return <ConfirmedLoading />;
  return <ConfirmedBooking booking={booking.data} questions={config.data?.questions ?? []} />;
}

export function ConfirmedLoading() {
  return <LoadingState label="Loading your booking…" className="er-container min-h-96" />;
}
