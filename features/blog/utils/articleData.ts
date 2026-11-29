import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import type { Article } from "@/features/blog/types/article";
import { PERSON_ID } from "@/utils/structuredData";

// Article structured data (brief §11.1): author Mukta Patil, the original publication date and
// the article's own address. The image is the featured image.
export const articleData = (article: Article, path: string) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: article.title,
  description: article.seoDescription,
  image: new URL(article.image, BRAND.url).toString(),
  datePublished: article.publishedAt,
  dateModified: article.publishedAt,
  author: { "@id": PERSON_ID, "@type": "Person", name: BRAND.founder, url: new URL(ROUTES.about, BRAND.url).toString() },
  publisher: { "@type": "Organization", name: BRAND.name, url: BRAND.url },
  mainEntityOfPage: new URL(path, BRAND.url).toString(),
});
