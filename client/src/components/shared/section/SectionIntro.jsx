import { cn } from "cn";
import { BlurIn } from "@/components/motion/BlurIn";
import { twoDigits } from "@/utils/shared/twoDigits";

// Eyebrow, optional italic accent, title, lead and a large faded count, each
// revealed one after another.
export function SectionIntro({
  eyebrow,
  accent,
  title,
  lead,
  count,
  center = false,
  eyebrowHeading = false,
  className,
}) {
  const Eyebrow = eyebrowHeading ? "h2" : "p";
  const Title = eyebrowHeading ? "p" : "h2";
  return (
    <div className={cn("max-w-3xl", center && "mx-auto text-center", className)}>
      <BlurIn>
        <Eyebrow className="m-0 type-eyebrow text-accent-deep">{eyebrow}</Eyebrow>
      </BlurIn>
      {accent ? (
        <BlurIn delay={0.05}>
          <p className="mt-3 mb-0 type-eyebrow text-accent-deep">{accent}</p>
        </BlurIn>
      ) : null}
      <BlurIn delay={0.1}>
        <Title className="mt-3 mb-0 font-heading text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl">{title}</Title>
        <span aria-hidden className={cn("mt-4 block h-[3px] w-12 rounded-full bg-accent", center && "mx-auto")} />
      </BlurIn>
      {lead ? (
        <BlurIn delay={0.15}>
          <p className="mt-4 mb-0 text-text">{lead}</p>
        </BlurIn>
      ) : null}
      {count ? (
        <BlurIn delay={0.2}>
          <p className="mt-5 mb-0 font-heading text-5xl leading-none font-bold text-accent/45 tabular-nums sm:text-6xl">
            {twoDigits(count)}
          </p>
        </BlurIn>
      ) : null}
    </div>
  );
}
