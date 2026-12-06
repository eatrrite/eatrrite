import { BlurIn, BlurInItem } from "@/components/motion/BlurIn";
import { PageSection } from "@/components/shared/section/PageSection";
import { SectionIntro } from "@/components/shared/section/SectionIntro";
import { pageFood } from "@/constants/home/floatingFood";

type PlanLength = { length: string; title: string; text: string };

type PlanLengthsProps = {
  copy: { pill: string; title: string; lead: string; items: readonly PlanLength[]; note: string };
};

// Why the programs run for 30, 90 or 180 days: the idea behind them, then what each length
// is for, in the home page's process card style.
export function PlanLengthsSection({ copy }: PlanLengthsProps) {
  return (
    <PageSection tone="white" food={pageFood(1)}>
      <SectionIntro eyebrow={copy.pill} title={copy.title} lead={copy.lead} center />
      <ol className="mt-10 mb-0 grid gap-4 p-0 md:grid-cols-3">
        {copy.items.map((item, index) => (
          <BlurInItem key={item.length} delay={0.1 + index * 0.08} className="h-full list-none rounded-lg border border-border bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-beige-deep/40">
            <h3 className="m-0 font-heading text-ink">
              <span className="block text-3xl font-bold text-accent-deep tabular-nums">{item.length}</span>
              <span className="mt-2 block text-lg font-bold">{item.title}</span>
            </h3>
            <p className="mt-2 mb-0 text-sm leading-relaxed text-text">{item.text}</p>
          </BlurInItem>
        ))}
      </ol>
      <BlurIn delay={0.2}>
        <p className="mx-auto mt-8 mb-0 max-w-2xl text-center text-text">{copy.note}</p>
      </BlurIn>
    </PageSection>
  );
}
