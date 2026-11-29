// One block of an article's body, in the order the original article prints them.
export type ArticleBlock =
  | { kind: "h2"; text: string }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] };

export type Article = {
  /** The address part: /blog/[slug]. Lowercase words joined with hyphens, for search. */
  slug: string;
  /** The article's own title, shown as the page H1 and on the card. */
  title: string;
  /** The browser tab title, under about 60 characters. */
  seoTitle: string;
  /** Under about 155 characters. */
  seoDescription: string;
  /** The category from the brief's list (Weight, Gut Health, PMOS & Hormones, ...). */
  category: string;
  /** India date, YYYY-MM-DD. */
  publishedAt: string;
  /** Path under public/ for the featured image, WebP. */
  image: string;
  imageAlt: string;
  /** Photo credit under the image, as the licence asks (CC BY and CC BY-SA need it). */
  imageCredit: string;
  /** The photo's own page, linked from the credit. */
  imageSource: string;
  blocks: ArticleBlock[];
};
