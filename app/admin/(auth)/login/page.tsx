import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = { title: "Admin log in | Eat Rrite" };

export default function AdminLoginPage() {
  return <LoginForm />;
}
