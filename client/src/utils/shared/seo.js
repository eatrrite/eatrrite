import { BRAND } from "@/constants/brand";

// Title, description, self-referencing canonical and the share preview (Open Graph, 1200×630)
// for one page, so every page has all four (brief §4, §6.2, §6.5).
export function pageMetadata({ title, description, path, noindex = false }) {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: BRAND.name,
      locale: BRAND.locale,
      url: path,
      title,
      description,
      images: [{ url: BRAND.shareImage, width: 1200, height: 630, alt: BRAND.shareImageAlt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [{ url: BRAND.shareImage, alt: BRAND.shareImageAlt }] },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
