import type { ArticleBlock as ArticleBlockData } from "@/features/blog/types/article";

// One block of the article body, with the heading, paragraph or list it was printed as.
export function ArticleBlock({ block }: { block: ArticleBlockData }) {
  if (block.kind === "h2") {
    return <h2 className="mt-12 mb-4 font-heading text-2xl leading-snug font-bold text-ink">{block.text}</h2>;
  }
  if (block.kind === "ul") {
    return (
      <ul className="mb-6 list-disc space-y-2 pl-6 text-base leading-[1.8] text-text">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  return <p className="mb-5 text-base leading-[1.8] text-text">{block.text}</p>;
}
