import { Suspense, type ReactNode } from "react";
import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { LoadingState } from "@/components/shared/LoadingState";
import { Toaster } from "@/components/ui/sonner";
import { ensureProfile } from "@/features/auth/services/profiles";
import { requireAdmin } from "@/features/auth/services/session";

// Checks the session, then shows the panel. Each page checks it again and loads its own data.
async function SignedInLayout({ children }: { children: ReactNode }) {
  const profile = await ensureProfile(await requireAdmin());
  return <AdminLayout profile={profile}>{children}</AdminLayout>;
}

export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<LoadingState label="Loading the admin…" className="admin-shell h-dvh bg-background" />}>
        <SignedInLayout>{children}</SignedInLayout>
      </Suspense>
      <Toaster />
    </>
  );
}
