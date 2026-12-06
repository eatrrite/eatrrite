import type { Article } from "@/features/blog/types/article";

const RELATED_COUNT = 3;

// The article for a URL slug, or undefined for an unknown slug (the page then shows not found).
export function findArticle(articles: readonly Article[], slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}

// The first paragraph as plain text, used as the card's short description.
export function excerptOf(article: Article): string {
  const parts = article.body.split(/\n\s*\n/).map((part) => part.trim());
  const first = parts.find(isParagraph);
  if (!first) return "";
  return plainText(first);
}

// Headings ("#"), lists ("- ", "* ", "1. ") and quotes (">") are not paragraphs.
function isParagraph(part: string): boolean {
  if (part === "") return false;
  return !/^(#|[-*+] |\d+\. |>)/.test(part);
}

// Links keep their words; bold and italic marks and escape backslashes are dropped.
function plainText(markdown: string): string {
  const withoutLinks = markdown.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
  const withoutMarks = withoutLinks.replaceAll("*", "").replaceAll("_", "").replaceAll("\\", "");
  return withoutMarks.replace(/\s+/g, " ");
}

// Up to three other articles: same category first, then the rest in order.
export function relatedArticles(article: Article, articles: readonly Article[]): Article[] {
  const others = articles.filter((item) => item.slug !== article.slug);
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
