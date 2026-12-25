import { siteRedirects } from "./src/constants/routes/redirects.js";

// Testing on a phone through a Cloudflare quick tunnel: the dev server must serve its scripts to
// the tunnel's address.
const TUNNELS = ["*.trycloudflare.com"];

const nextConfig = {
  allowedDevOrigins: TUNNELS,
  cacheComponents: true,
  partialPrefetching: true,
  // The admin pages only render in the browser, after the login check, so the dev server cannot
  // check them ahead of time and would warn on every one.
  experimental: { instantInsights: { validationLevel: "manual-warning" } },
  images: {
    // AVIF first (about a quarter smaller than WebP), WebP for browsers without it.
    formats: ["image/avif", "image/webp"],
    // 60 for large photos below the first screen (a smaller first load), 75 normal, 90 hero.
    qualities: [60, 75, 90],
    // Images edited in Cosmic.
    remotePatterns: [new URL("https://cdn.cosmicjs.com/**")],
  },
  // Old addresses → new pages (301). The list lives in src/constants/routes/redirects.js.
  async redirects() {
    return siteRedirects();
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
