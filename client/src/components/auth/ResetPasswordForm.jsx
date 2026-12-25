"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SubmitButton } from "@/components/shared/form/SubmitButton";
import { TextField } from "@/components/shared/form/TextField";
import { AuthCard, AuthError } from "@/components/auth/AuthCard";
import { resetPassword } from "@/services/auth/authService";
import { ADMIN_ROUTES } from "@/constants/routes/routes";

// The page the reset email opens (?token=…). Neon Auth adds ?error=… when the link is no good.
export function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const linkBroken = !token || Boolean(params.get("error"));
  const [error, formAction, pending] = useActionState(submit, null);

  // Returns the message to show, or null once the login page is opening.
  async function submit(_error, form) {
    try {
      await resetPassword({ token, password: form.get("password"), confirm: form.get("confirm") });
    } catch (cause) {
      return cause.message;
    }
    router.push(`${ADMIN_ROUTES.login}?reset=done`);
    return null;
  }

  return (
    <AuthCard title="Set a new password" lead="Choose a new password for your admin account.">
      {linkBroken ? (
        <AuthError message="This reset link has expired or was already used. Ask for a new one." />
      ) : (
        <form action={formAction} className="mt-6 grid gap-4">
          <TextField id="new-password" label="New password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          <TextField id="confirm-password" label="Confirm new password" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
          {error ? <AuthError message={error} /> : null}
          <SubmitButton size="lg" className="mt-2 w-full" pending={pending} pendingLabel="Saving…">
            Save new password
          </SubmitButton>
        </form>
      )}
      <p className="mt-4 text-center text-sm text-muted-foreground">
        <Link href={linkBroken ? ADMIN_ROUTES.forgotPassword : ADMIN_ROUTES.login} className="font-medium text-primary hover:underline">
          {linkBroken ? "Send a new link" : "Back to log in"}
        </Link>
      </p>
    </AuthCard>
  );
}
