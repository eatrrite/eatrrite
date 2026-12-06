import { BlurIn } from "@/components/motion/BlurIn";
import { PageSection } from "@/components/shared/section/PageSection";
import { SectionIntro } from "@/components/shared/section/SectionIntro";
import { pageFood } from "@/constants/home/floatingFood";

type SupportProps = {
  copy: { pill: string; title: string; text: string };
};

// What 24×7 support means: the Friday check-in is a scheduled review, not the only day to talk.
export function SupportSection({ copy }: SupportProps) {
  return (
    <PageSection tone="beige" food={pageFood(2)}>
      <SectionIntro eyebrow={copy.pill} title={copy.title} center />
      <BlurIn delay={0.2}>
        <p className="mx-auto mt-6 mb-0 max-w-3xl text-center text-text">{copy.text}</p>
      </BlurIn>
    </PageSection>
  );
}
