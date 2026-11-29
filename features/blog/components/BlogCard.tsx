import Image from "next/image";
import { LinkButton } from "@/components/shared/section/LinkButton";
import { blogPath } from "@/constants/routes";
import type { Article } from "@/features/blog/types/article";
import { excerptOf, formatArticleDate } from "@/features/blog/utils/articles";

// One article card: featured image, date and category, title, a short excerpt and Read More.
// Every card has the same image frame and the same clamped text, so the grid lines up.
export function BlogCard({ article }: { article: Article }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-beige-deep">
        <Image
          src={article.image}
          alt={article.imageAlt}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <p className="m-0 text-xs font-semibold tracking-wide text-muted-foreground">
          {formatArticleDate(article.publishedAt)} · {article.category}
        </p>
        {/* Fixed heights for two title lines and three excerpt lines, so every card's buttons line up. */}
        <h2 className="m-0 line-clamp-2 min-h-13 font-heading text-lg leading-snug font-bold text-ink">{article.title}</h2>
        <p className="m-0 line-clamp-3 min-h-18 flex-1 text-sm leading-relaxed text-text">{excerptOf(article)}</p>
        <div className="mt-2">
          <LinkButton href={blogPath(article.slug)} ariaLabel={`Read more: ${article.title}`}>
            Read More
          </LinkButton>
        </div>
      </div>
    </article>
  );
}
