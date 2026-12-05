import { NextResponse, type NextRequest } from "next/server";
import { NEXT_PARAM } from "@/features/auth/utils/nextPath";
import { ADMIN_ROUTES } from "@/features/auth/utils/routes";

// When Neon Auth sends a visitor to the login page, adds the page they asked for as ?next=.
// Every other response is returned as it is. Cookies on the redirect are kept.
export function rememberRequestedPage(request: NextRequest, response: NextResponse): NextResponse {
  const location = response.headers.get("location");
  if (!location) return response;
  const login = new URL(location, request.url);
  if (login.pathname !== ADMIN_ROUTES.login) return response;

  // Neon Auth copies the page's own query onto the login address; it belongs inside ?next=.
  login.search = "";
  login.searchParams.set(NEXT_PARAM, `${request.nextUrl.pathname}${request.nextUrl.search}`);
  const headers = new Headers(response.headers);
  headers.set("location", login.toString());
  return new NextResponse(null, { status: response.status, headers });
}
