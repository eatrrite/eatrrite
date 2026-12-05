import type { NextRequest } from "next/server";
import { neonAuth } from "@/features/auth/services/neonAuth";
import { rememberRequestedPage } from "@/features/auth/utils/rememberRequestedPage";
import { ADMIN_ROUTES } from "@/features/auth/utils/routes";

// Anyone without a session who opens an admin page goes to the admin login, which remembers
// that page and opens it after sign-in. The admin layout also checks the email is an admin email.
export default async function proxy(request: NextRequest) {
  const response = await neonAuth().middleware({ loginUrl: ADMIN_ROUTES.login })(request);
  return rememberRequestedPage(request, response);
}

export const config = {
  matcher: ["/admin", "/admin/((?!login|signup|forgot-password|reset-password).*)"],
};
