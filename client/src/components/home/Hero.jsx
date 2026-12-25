import Link from "next/link";
import { CalendarDays, LayoutGrid } from "lucide-react";
import { HeroMotion } from "@/components/motion/HeroMotion";
import { Button } from "@/components/ui/button";
import { getPage } from "@/services/cms/cmsContent";
import { HeroEyebrow } from "@/components/home/hero/HeroEyebrow";
import { HeroFeatures } from "@/components/home/hero/HeroFeatures";
import { HeroTrustBadge } from "@/components/home/hero/HeroTrustBadge";
import { HeroSlideProvider } from "@/components/home/hero/HeroSlideContext";
import { HeroTitle } from "@/components/home/hero/HeroTitle";
import { HeroSlides } from "@/components/home/HeroSlides";

// The home hero: photo slides behind an eyebrow, headline, lead, buttons, features and trust badge.
export async function Hero() {
  const home = await getPage("home-page");
  const { hero } = home;
  return (
    <HeroSlideProvider count={hero.slides.length}>
      <section className="relative flex min-h-[70vh] items-center overflow-hidden text-white md:min-h-[85vh] er-md:pb-0">
        <HeroSlides slides={hero.slides} />
        {/* Phones: an even teal overlay, since the text spans the full width there. From md up it fades out to the right.
            Both states are background-image gradients: a base background-color would stay painted under the md fade. */}
        <div className="absolute inset-0 z-2 bg-[linear-gradient(rgba(1,78,78,0.82),rgba(1,78,78,0.82))] md:bg-[linear-gradient(90deg,rgba(1,78,78,0.82),rgba(1,78,78,0))]" />
        <div className="er-container relative z-3 py-16">
          <div className="max-w-xl lg:max-w-[56rem]">
            <HeroMotion delay={0.05}>
              <HeroEyebrow text={hero.pill} />
            </HeroMotion>
            <HeroMotion delay={0.18}>
              <HeroTitle slides={hero.slides} />
            </HeroMotion>
            <HeroMotion delay={0.32}>
              <p className="mt-6 mb-0 max-w-md text-base leading-relaxed text-white/85 sm:text-lg">
                {hero.text}
              </p>
            </HeroMotion>
            <HeroMotion delay={0.45}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button
                  size="xl"
                  variant="accent"
                  className="!rounded-full"
                  nativeButton={false}
                  render={<Link prefetch={false} href={hero.primaryCta.href} />}
                >
                  <CalendarDays />
                  {hero.primaryCta.label}
                </Button>
                <Button
                  size="xl"
                  variant="light"
                  className="!rounded-full"
                  nativeButton={false}
                  render={<Link prefetch={false} href={hero.secondaryCta.href} />}
                >
                  <LayoutGrid />
                  {hero.secondaryCta.label}
                </Button>
              </div>
            </HeroMotion>
            <HeroMotion delay={0.58}>
              <HeroFeatures />
            </HeroMotion>
            <HeroMotion delay={0.7} className="mt-8 lg:hidden">
              <HeroTrustBadge />
            </HeroMotion>
          </div>
        </div>
        {/* Desktop: pinned to the right edge, centred vertically, tilted 45 degrees about its centre. translate-x-4 puts its corner on the edge. */}
        <HeroMotion
          delay={0.7}
          className="absolute top-10 right-20 z-3 hidden lg:block"
        >
          <HeroTrustBadge className="translate-x-4" />
        </HeroMotion>
      </section>
    </HeroSlideProvider>
  );
}
