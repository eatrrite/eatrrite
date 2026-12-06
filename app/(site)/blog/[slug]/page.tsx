import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/layout/PageBanner";
import { ClosingBlock } from "@/components/shared/ClosingBlock";
import { JsonLd } from "@/components/shared/JsonLd";
import { PageSection } from "@/components/shared/section/PageSection";
import { pageFood } from "@/constants/home/floatingFood";
import { blogPath, ROUTES } from "@/constants/routes";
import { ArticleBody } from "@/features/blog/components/ArticleBody";
import { ArticleRelated } from "@/features/blog/components/ArticleRelated";
import { findArticle } from "@/features/blog/utils/articles";
import { articleData } from "@/features/blog/utils/articleData";
import { getPosts } from "@/features/cms/services/cmsContent";
import { pageMetadata } from "@/utils/seo";

// Every post is prerendered by generateStaticParams. A post published later in Cosmic renders on
// its first visit. An unknown slug shows the not-found page.
export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = findArticle(await getPosts(), (await params).slug);
  if (!article) return {};
  return pageMetadata({ title: article.seoTitle, description: article.seoDescription, path: blogPath(article.slug) });
}

export default async function ArticlePage({ params }: Props) {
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
