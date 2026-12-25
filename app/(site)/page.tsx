import type { Metadata } from "next";
import { JsonLd } from "@/components/shared/JsonLd";
import { getPage } from "@/features/cms/services/cmsContent";
import { faqData, websiteData } from "@/utils/structuredData";
import { pageMetadata } from "@/utils/seo";
import { FLOATING_FOOD } from "@/constants/home/floatingFood";
import { ROUTES } from "@/constants/routes";
import { AboutSection } from "@/components/home/AboutSection";
import { CredentialsStrip } from "@/components/home/CredentialsStrip";
import { CtaSection } from "@/components/home/CtaSection";
import { FaqSection } from "@/components/shared/FaqSection";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { ProcessSection } from "@/components/home/ProcessSection";
import { ProgramGridSection } from "@/components/home/ProgramGridSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";

export const metadata: Metadata = pageMetadata({
  title: "Eat Rrite | Holistic Nutrition and Wellbeing",
  description: "Nutritionist, Yoga Teacher & Life Coach · Since 2018 · Featured in The New Indian Express and Deccan Chronicle · Clients in 10+ countries",
  path: ROUTES.home,
});

export default async function HomePage() {
  const home = await getPage("home-page");
  return (
    <>
      <JsonLd data={websiteData()} />
      <JsonLd data={faqData(home.faq.items)} />
      <Hero />
      <CredentialsStrip />
      <AboutSection />
      <Marquee />
      <ProgramGridSection />
      <WhyChooseSection />
      <ProcessSection />
      <FaqSection faq={home.faq} food={FLOATING_FOOD.faq} defer />
      {/* Blog section hidden until the Media articles are live (brief §5.1). */}
      <TestimonialsSection />
      <CtaSection />
    </>
  );
}
