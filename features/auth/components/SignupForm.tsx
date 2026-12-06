"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ADMIN_ROUTES } from "@/constants/routes";
import { AuthCard, AuthError } from "@/features/auth/components/AuthCard";
import { signUpAction } from "@/features/auth/services/authActions";

// Creates the admin account. Only an email in ADMIN_EMAILS may sign up (checked on the server).
export function SignupForm() {
  const [state, formAction, pending] = useActionState(signUpAction, null);

  return (
    <AuthCard title="Create account" lead="Only the Eat Rrite admin email can create an account.">
      <form action={formAction}>
        <div className="mt-6 grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="auth-name">Full name</Label>
            <Input id="auth-name" name="name" autoComplete="name" required placeholder="Mukta Patil" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="auth-email">Email</Label>
            <Input id="auth-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="auth-password">Password</Label>
            <Input id="auth-password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          </div>
        </div>

        {state?.error ? <AuthError message={state.error} /> : null}

        <Button type="submit" size="lg" disabled={pending} className="mt-6 w-full">
          {pending ? "Creating account…" : "Create account"}
        </Button>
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
