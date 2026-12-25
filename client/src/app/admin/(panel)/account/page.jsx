"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ListTodo, Users } from "lucide-react";
import { ProfileHeroCard } from "@/components/admin/account/ProfileHeroCard";
import { ProfileQuickLinks } from "@/components/admin/account/ProfileQuickLinks";
import { AdminPage } from "@/components/admin/AdminPage";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchCounts } from "@/services/admin/dashboardService";
import { fetchProfile } from "@/services/admin/profileService";

export default function AdminAccountPage() {
  const profile = useQuery({ queryKey: QUERY_KEYS.PROFILE, queryFn: fetchProfile });
  const counts = useQuery({ queryKey: QUERY_KEYS.COUNTS, queryFn: fetchCounts });
  const queries = [profile, counts];

  const failed = queries.find((query) => query.isLoadingError);
  if (failed) return <ErrorState error={failed.error} retry={failed.refetch} />;
  if (queries.some((query) => query.isPending)) return <LoadingState className="min-h-[60dvh]" />;

  return (
    <AdminPage>
      <AdminPageHeader eyebrow="Account" title="Your profile" description="A quiet overview of your admin identity and shortcuts." />
      <div className="grid gap-4 lg:grid-cols-[2fr_3fr]">
        <ProfileHeroCard profile={profile.data} />
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            <StatCard label="Leads" value={String(counts.data.leads)} icon={Users} tone="coral" note="In your lead list" />
            <StatCard label="Appointments" value={String(counts.data.appointments)} icon={CalendarDays} tone="gold" note="Total consultations logged" />
            <StatCard label="Open todos" value={String(counts.data.openTodos)} icon={ListTodo} tone="leaf" note="Still on your list" className="col-span-2 sm:col-span-1" />
          </div>
          <ProfileQuickLinks />
        </div>
      </div>
    </AdminPage>
  );
}
