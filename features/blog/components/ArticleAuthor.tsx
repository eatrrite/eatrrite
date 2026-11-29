import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import type { Article } from "@/features/blog/types/article";
import { formatArticleDate } from "@/features/blog/utils/articles";

// The author box under the title (brief §11.1): Mukta's photo, name, credentials, a link to
// About, and the published date.
export function ArticleAuthor({ article }: { article: Article }) {
  return (
    <div className="flex flex-col gap-4 border-y border-border py-5 sm:flex-row sm:items-center">
      <div className="flex items-center gap-4">
        <Image
          src="/images/about/mukta-patil-nutritionist.jpg"
          alt="Mukta Patil"
          width={56}
          height={56}
          className="size-14 rounded-full object-cover"
        />
        <div>
          <p className="m-0 font-semibold text-ink">Mukta Patil</p>
          <p className="m-0 text-sm text-text">Nutritionist, Yoga Teacher &amp; Life Coach</p>
        </div>
      </div>
      <p className="m-0 text-sm text-muted-foreground sm:ml-auto">
        Published {formatArticleDate(article.publishedAt)} ·{" "}
        <Link href={ROUTES.about} className="font-semibold text-primary hover:underline">
          About Mukta
        </Link>
      </p>
    </div>
  );
}
