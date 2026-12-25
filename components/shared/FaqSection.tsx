import type { ComponentProps } from "react";
import Image from "next/image";
import { BlurIn } from "@/components/motion/BlurIn";
import { FaqPicker } from "@/components/shared/FaqPicker";
import { PageSection } from "@/components/shared/section/PageSection";
import { SectionIntro } from "@/components/shared/section/SectionIntro";

type FaqSectionProps = {
  /** The page's `faq` copy from Cosmic. */
  faq: { pill: string; title: string; image: string; items: readonly { q: string; a: string }[] };
  food: ComponentProps<typeof PageSection>["food"];
  defer?: boolean;
};

// Illustration, heading with the number of questions, then the question picker.
export function FaqSection({ faq, food, defer }: FaqSectionProps) {
  return (
    <PageSection id="faqs" tone="white" food={food} defer={defer}>
      <div className="grid items-end gap-8 lg:grid-cols-[auto_1fr] lg:gap-12">
        <BlurIn className="mx-auto w-40 sm:w-48 lg:mx-0">
          <Image src={faq.image} alt="Mukta Patil answering common nutrition questions" width={433} height={326} sizes="192px" className="h-auto w-full mix-blend-multiply" />
        </BlurIn>
        <SectionIntro eyebrow={faq.pill} title={faq.title} count={faq.items.length} />
      </div>
      <BlurIn delay={0.12} className="mt-10">
        <FaqPicker items={faq.items} />
      </BlurIn>
    </PageSection>
  );
}
