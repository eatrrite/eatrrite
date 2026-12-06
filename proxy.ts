import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_ROUTES } from "@/constants/routes";
import { neonAuth } from "@/features/auth/services/neonAuth";
import { NEXT_PARAM } from "@/features/auth/utils/nextPath";

// Runs before every admin page (see `matcher`). Neon Auth lets a signed-in visitor through and
// sends anyone else to the login page. We add the page they asked for as ?next=, so the login
// opens it afterwards (signInAction). The admin layout also checks the email is an admin email.
export default async function proxy(request: NextRequest) {
  const response = await neonAuth().middleware({ loginUrl: ADMIN_ROUTES.login })(request);

  // Signed in (no redirect), or a redirect somewhere other than the login page: pass it on.
  const location = response.headers.get("location");
  if (!location) return response;
  const login = new URL(location, request.url);
  if (login.pathname !== ADMIN_ROUTES.login) return response;

  // Neon Auth copies the page's own query onto the login address; it belongs inside ?next=.
  // The headers are copied, so the cookies Neon Auth set on the redirect are kept.
  login.search = "";
  login.searchParams.set(NEXT_PARAM, `${request.nextUrl.pathname}${request.nextUrl.search}`);
  const headers = new Headers(response.headers);
  headers.set("location", login.toString());
  return new NextResponse(null, { status: response.status, headers });
}

// Next.js needs this list written out: every admin page except the sign-in pages.
export const config = {
  matcher: ["/admin", "/admin/((?!login|signup|forgot-password|reset-password).*)"],
};
