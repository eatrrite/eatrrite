import type { Article } from "@/features/blog/types/article";
import { CMS_POSTS } from "@/features/cms/sources";

// The categories from the brief (§11). Mukta picks one per post.
export const POST_CATEGORIES = [
  "Weight",
  "Diabetes",
  "Gut Health",
  "PMOS & Hormones",
  "Perimenopause & Menopause",
  "Mind & Lifestyle",
  "Yoga",
];

// The fields of the Cosmic "posts" type, written out by hand: a date, a category list and a
// long text editor cannot be guessed from the article files. The post's title and slug are
// Cosmic's own object title and slug. Cosmic asks for a "value" (the default) on every field.
export const POST_FIELDS = [
  { key: "seoTitle", title: "SEO title (browser tab, under 60 characters)", type: "text", required: true, value: "" },
  { key: "seoDescription", title: "SEO description (under 155 characters)", type: "textarea", required: true, value: "" },
  { key: "category", title: "Category", type: "select", required: true, value: POST_CATEGORIES[0], options: POST_CATEGORIES.map((value) => ({ value })) },
  { key: "publishedAt", title: "Published on", type: "date", required: true, value: "" },
  { key: "image", title: "Featured image", type: "file", required: true, value: "", media_validation_type: "image" },
  { key: "imageAlt", title: "Image description (alt text)", type: "text", required: true, value: "" },
  { key: "imageCredit", title: "Photo credit (if the licence asks for one)", type: "text", required: false, value: "" },
  { key: "imageSource", title: "Photo page link (for the credit)", type: "text", required: false, value: "" },
  { key: "body", title: "Article", type: "rich-text", required: true, value: "" },
];

// One article as a Cosmic object. `imageName` is the name Cosmic gave the uploaded image.
export function toCosmicPost(article: Article, imageName: string) {
  return {
    title: article.title,
    slug: article.slug,
    type: CMS_POSTS.type,
    status: "published",
    metadata: {
      seoTitle: article.seoTitle,
      seoDescription: article.seoDescription,
      category: article.category,
      publishedAt: article.publishedAt,
      image: imageName,
      imageAlt: article.imageAlt,
      imageCredit: article.imageCredit,
      imageSource: article.imageSource,
      body: article.body,
    },
  };
}
