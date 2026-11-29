import Image from "next/image";
import { BlurIn } from "@/components/motion/BlurIn";
import type { Article } from "@/features/blog/types/article";
import { ArticleAuthor } from "@/features/blog/components/ArticleAuthor";
import { ArticleBlock } from "@/features/blog/components/ArticleBlock";

// The article itself: author box, featured image with its photo credit, then the body at a
// comfortable reading width (about 70 characters a line). Every part eases in on scroll, as on
// the other pages.
export function ArticleBody({ article }: { article: Article }) {
  return (
    <article className="mx-auto max-w-3xl">
      <BlurIn>
        <ArticleAuthor article={article} />
      </BlurIn>
      <BlurIn delay={0.1} className="mt-8 mb-10">
        <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-beige-deep">
          <Image src={article.image} alt={article.imageAlt} fill sizes="(max-width: 768px) 100vw, 768px" priority className="object-cover" />
        </div>
        <p className="mt-2 mb-0 text-xs text-muted-foreground">
          <a href={article.imageSource} target="_blank" rel="noopener" className="hover:underline">
            {article.imageCredit}
          </a>
        </p>
      </BlurIn>
      {article.blocks.map((block, index) => (
        <BlurIn key={index}>
          <ArticleBlock block={block} />
        </BlurIn>
      ))}
    </article>
  );
}
