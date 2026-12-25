"use client";

import { useActionState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { SubmitButton } from "@/components/shared/form/SubmitButton";
import { TextField } from "@/components/shared/form/TextField";
import { AuthCard, AuthError } from "@/components/auth/AuthCard";
import { requestPasswordReset } from "@/services/auth/authService";
import { ADMIN_ROUTES } from "@/constants/routes/routes";

// Returns { sent: true }, or { error } to show under the field.
async function submit(_state, form) {
  try {
    await requestPasswordReset({ email: form.get("email") });
    return { sent: true };
  } catch (cause) {
    return { error: cause.message };
  }
}

// "Forgot password?": asks for the email and sends a one-time reset link to it.
export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(submit, null);

  return (
    <AuthCard title="Reset your password" lead="Enter your admin email and we'll send you a link to set a new password.">
      {state?.sent ? (
        <div className="mt-6 flex gap-3 rounded-xl bg-beige p-4 text-sm text-foreground">
          <MailCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
          <p className="m-0">If that email has an admin account, a reset link is on its way. It works once and expires soon, so use it shortly. Check your spam folder if it doesn&apos;t arrive.</p>
        </div>
      ) : (
        <form action={formAction} className="mt-6 grid gap-4">
          <TextField id="reset-email" label="Email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
          {state?.error ? <AuthError message={state.error} /> : null}
          <SubmitButton size="lg" className="mt-2 w-full" pending={pending} pendingLabel="Sending link…">
            Send reset link
          </SubmitButton>
        </form>
      )}
      <p className="mt-4 text-center text-sm text-muted-foreground">
        <Link href={ADMIN_ROUTES.login} className="font-medium text-primary hover:underline">Back to log in</Link>
      </p>
    </AuthCard>
  );
}
