import type { Metadata } from "next";
import { SignupForm } from "@/features/auth/components/SignupForm";

export const metadata: Metadata = { title: "Create admin account | Eat Rrite" };

export default function AdminSignupPage() {
  return <SignupForm />;
}
