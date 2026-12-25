"use client";

import { ErrorState } from "@/components/shared/ErrorState";

// The admin could not load at all (an unexpected error outside its pages).
export default function AdminError({ error, retry }) {
  return (
    <div className="admin-shell flex min-h-dvh items-center justify-center bg-background p-6">
      <ErrorState error={error} retry={retry} />
    </div>
  );
}
