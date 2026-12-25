import { SchedulePage } from "@/features/admin/components/schedule/SchedulePage";
import { getScheduleDays } from "@/features/appointment/services/bookingConfig";
import { requireAdmin } from "@/features/auth/services/session";

export default async function AdminSchedulePage() {
  await requireAdmin();
  return <SchedulePage savedDays={await getScheduleDays()} />;
}
