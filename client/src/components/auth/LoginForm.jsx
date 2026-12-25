"use client";

import { Suspense, useActionState } from "react";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SubmitButton } from "@/components/shared/form/SubmitButton";
import { TextField } from "@/components/shared/form/TextField";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ADMIN_ROUTES } from "@/constants/routes/routes";
import { AuthCard, AuthError } from "@/components/auth/AuthCard";
import { saveSession } from "@/lib/session";
import { login } from "@/services/auth/authService";
import { NEXT_PARAM, pathAfterLogin } from "@/utils/auth/nextPath";

// Admin log in. The API checks the email and password, then this opens the page the visitor
// asked for (?next=) or the dashboard. Errors show under the fields.
export function LoginForm() {
  const router = useRouter();
  const [error, formAction, pending] = useActionState(submit, null);

  // Returns the message to show, or null once the next page is opening.
  async function submit(_error, form) {
    try {
      saveSession(await login({ email: form.get("email"), password: form.get("password") }));
    } catch (cause) {
      return cause.message;
    }
    router.push(pathAfterLogin(form.get(NEXT_PARAM) ?? ""));
    return null;
  }

  return (
    <AuthCard title="Log In" lead="Log in to manage leads, appointments and the schedule.">
      <form action={formAction}>
        {/* Reads the address, so it renders in the browser; the rest of the form is ready at once. */}
        <Suspense fallback={null}>
          <AddressDetails />
        </Suspense>

        <div className="mt-6 grid gap-4">
          <TextField id="auth-email" label="Email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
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

        {error ? <AuthError message={error} /> : null}

        <SubmitButton size="lg" className="mt-6 w-full" pending={pending} pendingLabel="Logging in…">
          Log In
        </SubmitButton>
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
