"use client";

import { useSearchParams } from "next/navigation";
import { NEXT_PARAM } from "@/features/auth/utils/nextPath";

// Sends the page the visitor asked for (?next= on the login address) with the login form.
export function NextPageField() {
  const next = useSearchParams().get(NEXT_PARAM) ?? "";
  return <input type="hidden" name={NEXT_PARAM} value={next} readOnly />;
}
