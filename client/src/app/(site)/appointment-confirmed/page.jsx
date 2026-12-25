import { Suspense } from "react";
import { ConfirmedLoading, ConfirmedPage } from "@/components/appointment/confirmed/ConfirmedPage";

export const metadata = {
  title: "Appointment Confirmed | Eat Rrite",
  robots: { index: false, follow: false },
};

// Summary on the left, questionnaire then Meet link on the right. The booking's id is in the
// address, so the browser loads it.
export default function AppointmentConfirmedPage() {
  return (
    <section className="border-b border-border bg-card py-20">
      <Suspense fallback={<ConfirmedLoading />}>
        <ConfirmedPage />
      </Suspense>
    </section>
  );
}
