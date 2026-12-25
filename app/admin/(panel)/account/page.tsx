import { CalendarDays, ListTodo, Users } from "lucide-react";
import { ProfileHeroCard } from "@/features/admin/components/account/ProfileHeroCard";
import { ProfileQuickLinks } from "@/features/admin/components/account/ProfileQuickLinks";
import { AdminPage } from "@/features/admin/components/AdminPage";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { StatCard } from "@/features/admin/components/StatCard";
import { countRecords } from "@/features/admin/services/adminQueries";
import { ensureProfile } from "@/features/auth/services/profiles";
import { requireAdmin } from "@/features/auth/services/session";

export default async function AdminAccountPage() {
  const admin = await requireAdmin();
  const [profile, counts] = await Promise.all([ensureProfile(admin), countRecords()]);

  return (
    <AdminPage>
      <AdminPageHeader eyebrow="Account" title="Your profile" description="A quiet overview of your admin identity and shortcuts." />
      <div className="grid gap-4 lg:grid-cols-[2fr_3fr]">
        <ProfileHeroCard profile={profile} />
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            <StatCard label="Leads" value={String(counts.leads)} icon={Users} tone="coral" note="In your lead list" />
            <StatCard label="Appointments" value={String(counts.appointments)} icon={CalendarDays} tone="gold" note="Total consultations logged" />
            <StatCard label="Open todos" value={String(counts.openTodos)} icon={ListTodo} tone="leaf" note="Still on your list" className="col-span-2 sm:col-span-1" />
          </div>
          <ProfileQuickLinks />
        </div>
      </div>
    </AdminPage>
  );
}
