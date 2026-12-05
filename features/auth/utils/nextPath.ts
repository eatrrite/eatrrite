import { ADMIN_ROUTES } from "@/features/auth/utils/routes";

/** The login address holds the page the visitor asked for in ?next=. */
export const NEXT_PARAM = "next";

// Pages for signing in. Sending someone back to one after sign-in would make no sense.
const AUTH_PAGES: string[] = [
  ADMIN_ROUTES.login,
  ADMIN_ROUTES.signup,
  ADMIN_ROUTES.forgotPassword,
  ADMIN_ROUTES.resetPassword,
];

// Only used to read a path as an address. Anything that points to another site changes the origin.
const BASE = "http://admin.invalid";

// Where to go after sign-in. `next` comes from the address bar, so only an admin page of this
// site is accepted; anything else (empty, another site, a public page) opens the dashboard.
export function pathAfterLogin(next: string): string {
  if (!next.startsWith("/")) return ADMIN_ROUTES.home;
  const url = new URL(next, BASE);
  if (url.origin !== BASE) return ADMIN_ROUTES.home;
  if (!url.pathname.startsWith("/admin/")) return ADMIN_ROUTES.home;
  if (AUTH_PAGES.includes(url.pathname)) return ADMIN_ROUTES.home;
  return `${url.pathname}${url.search}`;
}
