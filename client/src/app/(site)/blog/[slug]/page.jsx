import { notFound } from "next/navigation";
import { PageBanner } from "@/components/layout/PageBanner";
import { ClosingBlock } from "@/components/shared/ClosingBlock";
import { JsonLd } from "@/components/shared/JsonLd";
import { PageSection } from "@/components/shared/section/PageSection";
import { pageFood } from "@/constants/home/floatingFood";
import { blogPath, ROUTES } from "@/constants/routes/routes";
import { ArticleBody } from "@/components/blog/ArticleBody";
import { ArticleRelated } from "@/components/blog/ArticleRelated";
import { findArticle } from "@/utils/blog/articles";
import { articleData } from "@/utils/blog/articleData";
import { getPosts } from "@/services/cms/cmsContent";
import { pageMetadata } from "@/utils/shared/seo";

// Every post is prerendered by generateStaticParams. A post published later in Cosmic renders on
// its first visit. An unknown slug shows the not-found page.
export const instant = false;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const article = findArticle(await getPosts(), (await params).slug);
  if (!article) return {};
  return pageMetadata({ title: article.seoTitle, description: article.seoDescription, path: blogPath(article.slug) });
}

export default async function ArticlePage({ params }) {
  const posts = await getPosts();
  const article = findArticle(posts, (await params).slug);
  if (!article) notFound();
  const path = blogPath(article.slug);
  return (
    <>
      <JsonLd data={articleData(article, path)} />
      <PageBanner title={article.title} crumb="Blog" path={path} parent={{ name: "Blog", path: ROUTES.blog }} />
      <PageSection tone="white" food={pageFood(3)}>
        <ArticleBody article={article} />
      </PageSection>
      <PageSection tone="beige" food={pageFood(4)}>
        <ArticleRelated article={article} articles={posts} />
      </PageSection>
      <ClosingBlock pathname={ROUTES.blog} />
    </>
  );
}
