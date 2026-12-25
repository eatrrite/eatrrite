import { BRAND } from "@/constants/brand";
import { ADMIN_ROUTES, ROUTES } from "@/constants/routes/routes";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: [ADMIN_ROUTES.root, ROUTES.appointmentConfirmed, "/thank-you"] },
    sitemap: new URL("/sitemap.xml", BRAND.url).toString(),
  };
}
