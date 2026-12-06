import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { ClosingBlock } from "@/components/shared/ClosingBlock";
import { EmptyState } from "@/components/shared/EmptyState";
import { LinkButton } from "@/components/shared/section/LinkButton";
import { PageSection } from "@/components/shared/section/PageSection";
import { SectionIntro } from "@/components/shared/section/SectionIntro";
import { pageFood } from "@/constants/home/floatingFood";
import { ROUTES } from "@/constants/routes";
import { BlogGrid } from "@/features/blog/components/BlogGrid";
import { getPosts } from "@/features/cms/services/cmsContent";
import { pageMetadata } from "@/utils/seo";

export const metadata: Metadata = pageMetadata({
  title: "Nutrition & Wellness Blog by Mukta Patil | Eat Rrite",
  description: "Nutrition research, healthy eating habits and holistic wellness tips from Eat Rrite.",
  path: ROUTES.blog,
});

// The posts from Cosmic, newest first. Each card opens its own page at /blog/[slug] (brief §11.1).
// With no articles, the page shows the empty state and points to the media page.
export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageBanner title="Blog" path={ROUTES.blog} />
      <PageSection tone="beige" food={pageFood(5)}>
        {posts.length === 0 ? (
          <EmptyState
            image="search"
            title="Articles are on their way"
            description="Meanwhile, read Mukta's columns and interviews."
            action={<LinkButton href={ROUTES.media}>See Mukta in the media</LinkButton>}
          />
        ) : (
          <>
            <SectionIntro eyebrow="Blog" title="Articles by Mukta Patil" center eyebrowHeading />
            <div className="mt-12">
              <BlogGrid articles={posts} />
            </div>
          </>
        )}
      </PageSection>
      <ClosingBlock pathname={ROUTES.blog} />
    </>
  );
}
