import { ARTICLES } from "@/features/blog/content";
import type { Article } from "@/features/blog/types/article";

const RELATED_COUNT = 3;

// The article for a URL slug, or undefined for an unknown slug (the page then shows not found).
export function findArticle(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}

// The first paragraph, used as the card's short description.
export function excerptOf(article: Article): string {
  const firstParagraph = article.blocks.find((block) => block.kind === "p");
  return firstParagraph?.kind === "p" ? firstParagraph.text : "";
}

// Up to three other articles: same category first, then the rest in order.
export function relatedArticles(article: Article): Article[] {
  const others = ARTICLES.filter((item) => item.slug !== article.slug);
  const sameCategory = others.filter((item) => item.category === article.category);
  const otherCategories = others.filter((item) => item.category !== article.category);
  return [...sameCategory, ...otherCategories].slice(0, RELATED_COUNT);
}

// "28 Nov 2026", as the brief writes dates.
export function formatArticleDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
