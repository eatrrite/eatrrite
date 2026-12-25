"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { LoadingState } from "@/components/shared/LoadingState";
import { ADMIN_ROUTES } from "@/constants/routes/routes";
import { queryClient } from "@/lib/queryClient";
import { getSession, SESSION_ENDED } from "@/lib/session";
import { NEXT_PARAM } from "@/utils/auth/nextPath";

// Runs `onChange` when the login ends here or in another tab.
function watchSession(onChange) {
  window.addEventListener(SESSION_ENDED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SESSION_ENDED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const isSignedIn = () => Boolean(getSession());
// The login is only in the browser, so while Next.js renders on the server the answer is unknown.
const isUnknown = () => null;

// Shows the panel to a signed-in admin only. Anyone else goes to the login page, which opens the
// page they asked for afterwards (?next=). The API checks the login again on every request.
export function AdminGuard({ children }) {
  const router = useRouter();
  const signedIn = useSyncExternalStore(watchSession, isSignedIn, isUnknown);

  useEffect(() => {
    if (signedIn !== false) return;
    queryClient.clear();
    const { pathname, search } = window.location;
    router.replace(`${ADMIN_ROUTES.login}?${NEXT_PARAM}=${encodeURIComponent(pathname + search)}`);
  }, [signedIn, router]);

  if (!signedIn) return <LoadingState label="Loading the admin…" className="admin-shell h-dvh bg-background" />;
  return <AdminLayout>{children}</AdminLayout>;
}
