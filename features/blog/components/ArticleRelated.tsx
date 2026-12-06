import { LinkButton } from "@/components/shared/section/LinkButton";
import { SectionIntro } from "@/components/shared/section/SectionIntro";
import { ROUTES } from "@/constants/routes";
import type { Article } from "@/features/blog/types/article";
import { BlogGrid } from "@/features/blog/components/BlogGrid";
import { relatedArticles } from "@/features/blog/utils/articles";

// Two or three other articles at the end, and a way back to the listing (brief §11.1).
type ArticleRelatedProps = { article: Article; articles: readonly Article[] };

export function ArticleRelated({ article, articles }: ArticleRelatedProps) {
  const related = relatedArticles(article, articles);
  if (related.length === 0) return null;
  return (
    <>
      <SectionIntro eyebrow="Keep reading" title="More from the blog" center eyebrowHeading />
      <div className="mt-10">
        <BlogGrid articles={related} />
      </div>
      <div className="mt-10 flex justify-center">
        <LinkButton href={ROUTES.blog} variant="outline">
          Back to all articles
        </LinkButton>
      </div>
    </>
  );
}
