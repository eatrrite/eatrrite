"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SubmitButton } from "@/components/shared/form/SubmitButton";
import { TextField } from "@/components/shared/form/TextField";
import { ADMIN_ROUTES } from "@/constants/routes/routes";
import { AuthCard, AuthError } from "@/components/auth/AuthCard";
import { saveSession } from "@/lib/session";
import { signup } from "@/services/auth/authService";

// Creates the admin account. Only an email in ADMIN_EMAILS may sign up (checked on the server).
export function SignupForm() {
  const router = useRouter();
  const [error, formAction, pending] = useActionState(submit, null);

  // Returns the message to show, or null once the dashboard is opening.
  async function submit(_error, form) {
    try {
      saveSession(await signup({ name: form.get("name"), email: form.get("email"), password: form.get("password") }));
    } catch (cause) {
      return cause.message;
    }
    router.push(ADMIN_ROUTES.dashboard);
    return null;
  }

  return (
    <AuthCard title="Create account" lead="Only the Eat Rrite admin email can create an account.">
      <form action={formAction}>
        <div className="mt-6 grid gap-4">
          <TextField id="auth-name" label="Full name" name="name" autoComplete="name" required placeholder="Mukta Patil" />
          <TextField id="auth-email" label="Email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
          <TextField id="auth-password" label="Password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </div>

        {error ? <AuthError message={error} /> : null}

        <SubmitButton size="lg" className="mt-6 w-full" pending={pending} pendingLabel="Creating account…">
          Create account
        </SubmitButton>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href={ADMIN_ROUTES.login} className="font-medium text-primary hover:underline">
            Log In
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
