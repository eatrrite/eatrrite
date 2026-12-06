import type { MetadataRoute } from "next";
import { API_ROOT } from "@/constants/api";
import { BRAND } from "@/constants/brand";
import { ADMIN_ROUTES, ROUTES } from "@/constants/routes";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: [ADMIN_ROUTES.root, API_ROOT, ROUTES.appointmentConfirmed, "/thank-you"] },
    sitemap: new URL("/sitemap.xml", BRAND.url).toString(),
  };
}
