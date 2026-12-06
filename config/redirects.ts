import type { Redirect } from "next/dist/lib/load-custom-routes";
import { ADMIN_ROUTES, programPath, ROUTES } from "../constants/routes";

// Every old address 301-redirects to its new page (brief §3 and §6.3). Internal links use the
// new addresses directly; these only catch old links, bookmarks and Google results. The old
// addresses are written out; the new ones come from constants/routes.ts.

// Old program slugs (PHP program.php?slug=… and the first Next.js build) → clean addresses.
const PROGRAM_SLUGS: [string, string][] = [
  ["weight-lifestyle-management", "weight-loss-indian-food"],
  ["diabetes-management", "diabetes-diet-plan"],
  ["gut-health", "gut-health-diet"],
  ["female-hormone-health", "female-hormone-health"],
];

// Old PHP pages → new pages.
const PAGES: [string, string][] = [
  ["/index.php", ROUTES.home],
  ["/about.php", ROUTES.about],
  ["/founder-profile.php", ROUTES.about],
  ["/programs.php", ROUTES.programs],
  ["/pricing.php", ROUTES.pricing],
  ["/blog.php", ROUTES.blog],
  ["/contact.php", ROUTES.contact],
  ["/appointment.php", ROUTES.appointment],
  ["/appointment", ROUTES.appointment],
  ["/cohort.php", ROUTES.cohort],
  ["/appointment-thank-you.php", ROUTES.appointment],
  ["/appointment-confirmed.php", ROUTES.appointmentConfirmed],
  // Old site pages found in Google (brief §3). More are added once Search Console lists them.
  ["/nutricare-for-mom-to-be.php", programPath("female-hormone-health")],
  // Old PHP pages with no page of their own now: send them home or to the closest page.
  ["/snackbar.php", ROUTES.home],
  ["/cohort-form/:path*", ROUTES.cohort],
  ["/appointment-form/:path*", ROUTES.appointment],
  ["/snackbar-form/:path*", ROUTES.home],
];

export function siteRedirects(): Redirect[] {
  const programQuery = PROGRAM_SLUGS.map(([from, to]) => ({
    source: "/program.php",
    has: [{ type: "query" as const, key: "slug", value: from }],
    destination: programPath(to),
    statusCode: 301 as const,
  }));
  const programPaths = PROGRAM_SLUGS.filter(([from, to]) => from !== to).map(([from, to]) => ({
    source: programPath(from),
    destination: programPath(to),
    statusCode: 301 as const,
  }));
  return [
    // One domain version: eatrrite.com → www.eatrrite.com, site-wide (brief §3).
    {
      source: "/:path*",
      has: [{ type: "host" as const, value: "eatrrite.com" }],
      destination: "https://www.eatrrite.com/:path*",
      statusCode: 301 as const,
    },
    // Vercel's own address served a full copy of the site: send its public pages to the real
    // domain. The API (payment webhooks) and admin keep working on it, and robots.txt blocks them.
    {
      source: "/:path((?!api/|admin).*)",
      has: [{ type: "host" as const, value: "eatrrite.vercel.app" }],
      destination: "https://www.eatrrite.com/:path",
      statusCode: 301 as const,
    },
    ...programQuery,
    { source: "/program.php", destination: ROUTES.programs, statusCode: 301 },
    ...programPaths,
    { source: ADMIN_ROUTES.root, destination: ADMIN_ROUTES.dashboard, permanent: false },
    ...PAGES.map(([source, destination]) => ({ source, destination, statusCode: 301 as const })),
  ];
}
