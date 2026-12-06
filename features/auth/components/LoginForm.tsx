"use client";

import { Suspense, useActionState } from "react";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ADMIN_ROUTES } from "@/constants/routes";
import { AuthCard, AuthError } from "@/features/auth/components/AuthCard";
import { signInAction } from "@/features/auth/services/authActions";
import { NEXT_PARAM } from "@/features/auth/utils/nextPath";

// Admin log in. The server action checks the email and password, then opens the page the
// visitor asked for (?next=) or the dashboard. Errors show under the fields.
export function LoginForm() {
  const [state, formAction, pending] = useActionState(signInAction, null);

  return (
    <AuthCard title="Log In" lead="Log in to manage leads, appointments and the schedule.">
      <form action={formAction}>
        {/* Reads the address, so it renders in the browser; the rest of the form is ready at once. */}
        <Suspense fallback={null}>
          <AddressDetails />
        </Suspense>

        <div className="mt-6 grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="auth-email">Email</Label>
            <Input id="auth-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="auth-password">Password</Label>
              <Link href={ADMIN_ROUTES.forgotPassword} className="text-sm font-medium text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
            <Input id="auth-password" name="password" type="password" autoComplete="current-password" required />
          </div>
        </div>

        {state?.error ? <AuthError message={state.error} /> : null}

        <Button type="submit" size="lg" disabled={pending} className="mt-6 w-full">
          {pending ? "Logging in…" : "Log In"}
        </Button>
      </form>
    </AuthCard>
  );
}

// What the login address carries: the page to open after sign-in (?next=, sent with the form),
// and ?reset=done after a password reset (a note above the fields).
function AddressDetails() {
  const params = useSearchParams();
  const next = params.get(NEXT_PARAM) ?? "";
  const resetDone = params.get("reset") === "done";

  return (
    <>
      <input type="hidden" name={NEXT_PARAM} value={next} readOnly />
      {resetDone ? (
        <p role="status" className="mt-4 flex items-center gap-2 rounded-lg bg-beige px-3 py-2 text-sm text-primary">
          <CircleCheck aria-hidden className="size-4 shrink-0" />
          Your password is updated. Log in with the new one.
        </p>
      ) : null}
    </>
  );
}
