import Image from "next/image";
import { BlurInItem } from "@/components/motion/BlurIn";
import { PageSection } from "@/components/shared/section/PageSection";
import { SectionIntro } from "@/components/shared/section/SectionIntro";
import { getPage } from "@/features/cms/services/cmsContent";
import { pageFood } from "@/constants/home/floatingFood";
import { twoDigits } from "@/utils/twoDigits";

// Mission, vision and approach as numbered cards with small real-photo icons.
export async function MissionSection() {
  const about = await getPage("about-page");
  const { mission } = about;
  return (
    <PageSection tone="white" food={pageFood(3)}>
      <SectionIntro eyebrow={mission.pill} title={mission.title} count={mission.cards.length} eyebrowHeading />
      <ol className="mt-10 mb-0 grid gap-5 p-0 md:grid-cols-3">
        {mission.cards.map((card, index) => (
          <BlurInItem key={card.title} delay={0.1 + index * 0.08} className="group rounded-lg border border-border bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-beige-deep/40">
            <div className="flex items-center gap-3">
              <Image
                src={card.image}
                alt={card.imageAlt}
                width={56}
                height={56}
                className="size-14 shrink-0 rounded-full object-cover ring-2 ring-accent/50 ring-offset-2 ring-offset-white"
              />
              <div className="min-w-0">
                <span className="font-heading text-sm font-bold text-primary/35 tabular-nums">{twoDigits(index + 1)}</span>
                <h3 className="m-0 font-heading text-xl font-bold text-ink">{card.title}</h3>
              </div>
            </div>
            {/* Each line break is doubled for a wider gap between paragraphs. */}
            <p className="mt-4 mb-0 text-sm leading-relaxed whitespace-pre-line text-text">{card.text.replaceAll("\n", "\n\n")}</p>
          </BlurInItem>
        ))}
      </ol>
    </PageSection>
  );
}
