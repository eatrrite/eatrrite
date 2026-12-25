import { LinkButton } from "@/components/shared/section/LinkButton";
import { SectionIntro } from "@/components/shared/section/SectionIntro";
import { ROUTES } from "@/constants/routes/routes";
import { BlogGrid } from "@/components/blog/BlogGrid";
import { relatedArticles } from "@/utils/blog/articles";

export function ArticleRelated({ article, articles }) {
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
