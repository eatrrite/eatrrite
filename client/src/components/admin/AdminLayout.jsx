"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchProfile } from "@/services/admin/profileService";

// The panel around every admin page: sidebar (a sheet on phones), header and the scrolling page.
export function AdminLayout({ children }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const profile = useQuery({ queryKey: QUERY_KEYS.PROFILE, queryFn: fetchProfile });

  if (profile.isLoadingError) {
    return (
      <div className="admin-shell flex min-h-dvh items-center justify-center bg-background p-6">
        <ErrorState error={profile.error} retry={profile.refetch} />
      </div>
    );
  }
  if (profile.isPending) return <LoadingState label="Loading the admin…" className="admin-shell h-dvh bg-background" />;

  return (
    <div className="admin-shell flex h-dvh overflow-hidden bg-background">
      <AdminSidebar
        collapsed={isSidebarCollapsed}
        onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
        <SheetContent side="left" className="w-64 max-w-[85vw] p-0" showCloseButton>
          <SheetHeader className="sr-only">
            <SheetTitle>Admin navigation</SheetTitle>
          </SheetHeader>
          <AdminSidebar
            mode="sheet"
            collapsed={false}
            onNavigate={() => setIsMobileNavOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <AdminHeader profile={profile.data} onMobileMenuClick={() => setIsMobileNavOpen(true)} />
        <main className="relative isolate min-h-0 flex-1 overflow-y-auto px-4 py-6 text-left sm:px-6 lg:px-8">
          {/* Soft teal and gold glows behind the page, as on the website; they never take clicks. */}
          <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
            <div className="absolute -top-40 right-[-10rem] size-[34rem] rounded-full bg-primary/[0.07] blur-3xl" />
            <div className="absolute bottom-[-12rem] left-[10%] size-[30rem] rounded-full bg-accent/[0.10] blur-3xl" />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
