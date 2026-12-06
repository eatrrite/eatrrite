import type { Metadata } from "next";
import { pageMetadata } from "@/utils/seo";
import { ROUTES } from "@/constants/routes";
import { PageBanner } from "@/components/layout/PageBanner";
import { BlurIn } from "@/components/motion/BlurIn";
import { PackageCards } from "@/components/shared/PackageCards";
import { PlanLengthsSection } from "@/components/pricing/PlanLengthsSection";
import { SupportSection } from "@/components/pricing/SupportSection";
import { PageSection } from "@/components/shared/section/PageSection";
import { SectionIntro } from "@/components/shared/section/SectionIntro";
import { getPage } from "@/features/cms/services/cmsContent";
import { pageFood } from "@/constants/home/floatingFood";

export const metadata: Metadata = pageMetadata({
  title: "Nutrition Program Plans: 30, 90 & 180 Days | Eat Rrite",
  description: "Why Eat Rrite programs run for 30, 90 or 180 days: time to build habits that last, with Friday check-ins and 24×7 support on WhatsApp.",
  path: ROUTES.pricing,
});

export default async function PricingPage() {
  const copy = await getPage("pricing-page");
  return (
    <>
      <PageBanner title="Pricing" path={ROUTES.pricing} />
      <PageSection tone="beige" food={pageFood(4)}>
        <SectionIntro eyebrow={copy.pill} title={copy.title} lead={copy.lead} center />
        <PackageCards badge />
        <BlurIn delay={0.2}>
          <p className="mx-auto mt-8 mb-0 max-w-2xl text-center text-sm text-text">{copy.note}</p>
        </BlurIn>
      </PageSection>
      <PlanLengthsSection copy={copy.approach} />
      <SupportSection copy={copy.support} />
    </>
  );
}
