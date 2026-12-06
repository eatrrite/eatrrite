import Markdown, { type Components } from "react-markdown";
import { BlurIn } from "@/components/motion/BlurIn";

// Only these parts of markdown are drawn. Anything else (images, code, tables, raw HTML) keeps
// just its text, so nothing pasted into Cosmic can break the page or run a script.
const ALLOWED_ELEMENTS = ["p", "h1", "h2", "h3", "ul", "ol", "li", "strong", "em", "a"];

const HEADING_CLASS = "mt-12 mb-4 font-heading text-2xl leading-snug font-bold text-ink";
const SUBHEADING_CLASS = "mt-10 mb-3 font-heading text-xl leading-snug font-bold text-ink";
const BULLET_LIST_CLASS = "mb-6 list-disc space-y-2 pl-6 text-base leading-[1.8] text-text";
const NUMBERED_LIST_CLASS = "mb-6 list-decimal space-y-2 pl-6 text-base leading-[1.8] text-text";
const PARAGRAPH_CLASS = "mb-5 text-base leading-[1.8] text-text";
const LINK_CLASS = "font-semibold text-primary hover:underline";

// Each block eases in on scroll, as on the other pages. A "#" heading is drawn as an H2,
// because the article title is the page's only H1.
const COMPONENTS: Components = {
  h1: ({ children }) => (
    <BlurIn>
      <h2 className={HEADING_CLASS}>{children}</h2>
    </BlurIn>
  ),
  h2: ({ children }) => (
    <BlurIn>
      <h2 className={HEADING_CLASS}>{children}</h2>
    </BlurIn>
  ),
  h3: ({ children }) => (
    <BlurIn>
      <h3 className={SUBHEADING_CLASS}>{children}</h3>
    </BlurIn>
  ),
  p: ({ children }) => (
    <BlurIn>
      <p className={PARAGRAPH_CLASS}>{children}</p>
    </BlurIn>
  ),
  ul: ({ children }) => (
    <BlurIn>
      <ul className={BULLET_LIST_CLASS}>{children}</ul>
    </BlurIn>
  ),
  ol: ({ children }) => (
    <BlurIn>
      <ol className={NUMBERED_LIST_CLASS}>{children}</ol>
    </BlurIn>
  ),
  a: ({ href, children }) => (
    <a href={href} className={LINK_CLASS}>
      {children}
    </a>
  ),
};

// The article body, written in markdown (in Cosmic or in the code copy).
export function ArticleMarkdown({ body }: { body: string }) {
  return (
    <Markdown allowedElements={ALLOWED_ELEMENTS} unwrapDisallowed skipHtml components={COMPONENTS}>
      {body}
    </Markdown>
  );
}
