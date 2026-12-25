import { isRecord } from "@/utils/cms/shapes";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Reads one Cosmic post ({ title, slug, metadata }) into an Article. Returns null when a field
// the page needs is empty, so one half-filled post never breaks /blog.
export function readPost(object) {
  if (!isRecord(object)) return null;
  const metadata = isRecord(object.metadata) ? object.metadata : {};
  const post = {
    slug: readText(object.slug),
    title: readText(object.title),
    seoTitle: readText(metadata.seoTitle),
    seoDescription: readText(metadata.seoDescription),
    category: readText(metadata.category),
    publishedAt: readText(metadata.publishedAt),
    image: readImageUrl(metadata.image),
    imageAlt: readText(metadata.imageAlt),
    imageCredit: readText(metadata.imageCredit),
    imageSource: readText(metadata.imageSource),
    body: readText(metadata.body),
  };
  if (!isComplete(post)) return null;
  return post;
}

// A select field may come back as the chosen text or as { key, value }.
function readText(value) {
  if (typeof value === "string") return value;
  if (isRecord(value) && typeof value.value === "string") return value.value;
  return "";
}

// A media field may come back as its address or as { url, imgix_url }.
function readImageUrl(value) {
  if (typeof value === "string") return value;
  if (isRecord(value) && typeof value.url === "string") return value.url;
  return "";
}

// The fields the listing and the article page cannot do without. The image credit and its
// link are optional: Mukta's own photos need none.
function isComplete(post) {
  const required = [post.slug, post.title, post.seoTitle, post.seoDescription, post.category, post.image, post.imageAlt, post.body];
  if (required.some((value) => value.trim() === "")) return false;
  return DATE_PATTERN.test(post.publishedAt);
}

// Newest first by published date. Posts with the same date keep their order (sort is stable).
export function newestFirst(posts) {
  return [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
