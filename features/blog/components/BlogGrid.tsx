import { BlurInItem } from "@/components/motion/BlurIn";
import type { Article } from "@/features/blog/types/article";
import { BlogCard } from "@/features/blog/components/BlogCard";

// The article cards: 3 per row on desktop, 2 on tablet, 1 on mobile.
export function BlogGrid({ articles }: { articles: readonly Article[] }) {
  return (
    <ul className="m-0 grid gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
      {articles.map((article, index) => (
        <BlurInItem key={article.slug} delay={0.05 + index * 0.05} className="list-none">
          <BlogCard article={article} />
        </BlurInItem>
      ))}
    </ul>
  );
}
