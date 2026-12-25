import { LeadsPage } from "@/features/admin/components/leads/LeadsPage";
import { listLeads } from "@/features/admin/services/adminQueries";
import { getQuestions } from "@/features/appointment/services/bookingConfig";
import { ageLimits } from "@/features/appointment/utils/questionnaire";
import { requireAdmin } from "@/features/auth/services/session";

export default async function AdminLeadsPage() {
  await requireAdmin();
  const [leads, questions] = await Promise.all([listLeads(), getQuestions()]);
  return <LeadsPage leads={leads} ages={ageLimits(questions)} />;
}
