"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// At most one reload per this many milliseconds.
const REFRESH_GAP_MS = 15_000;

// Reloads the page's data when the admin comes back to the tab, so a booking made on the website
// meanwhile shows without reloading the page. Open forms keep what was typed.
export function useRefreshOnFocus() {
  const router = useRouter();

  useEffect(() => {
    let lastRefresh = Date.now();

    function refresh() {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastRefresh < REFRESH_GAP_MS) return;
      lastRefresh = Date.now();
      router.refresh();
    }

    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [router]);
}
