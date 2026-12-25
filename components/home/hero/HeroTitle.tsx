"use client";

import { Fragment } from "react";
import { cn } from "cn";
import { useHeroSlide } from "@/components/home/hero/HeroSlideContext";
import { letterStarts } from "@/utils/letterStarts";
import { BrushMark } from "./BrushMark";

type HeroSlideCopy = { title: string; highlight: string };

/** Gap between one letter's reveal and the next; a full headline writes in about 2 seconds. */
const LETTER_STEP_MS = 15;

// One size for every slide. All headlines share one grid cell, so the tallest sets the height and
// nothing below moves. They wrap to three lines from sm up, and at most four on phones.
// Size classes come before leading-*, or tailwind-merge drops the leading.
const TITLE =
  "text-[clamp(1.5rem,6.7vw,1.6rem)] sm:text-[2.25rem] lg:text-[2.35rem] xl:text-[2.5rem] m-0 font-heading leading-[1.12] font-bold tracking-tight text-white";

// The hero headline for the current slide: white words, then the gold words with the brush mark.
// Each letter reveals in turn, so the line seems to write itself. Only the current one is the H1.
export function HeroTitle({ slides }: { slides: HeroSlideCopy[] }) {
  const { active } = useHeroSlide();
  return (
    <div className="grid">
      {slides.map((slide, i) => {
        const current = i === active;
        const Tag = current ? "h1" : "p";
        const full = `${slide.title} ${slide.highlight}`;
        return (
          <Tag
            key={full}
            aria-hidden={!current}
            aria-label={current ? full : undefined}
            className={cn(
              TITLE,
              i === 0 ? "max-w-[14ch]" : "max-w-[22ch]",
              "[grid-area:1/1] self-end sm:self-start transition-opacity duration-500 motion-reduce:transition-none",
              current ? "hero-title-active opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <span aria-hidden>
              <Letters text={slide.title} start={0} />{" "}
              <span className="text-accent">
                <Letters text={slide.highlight} start={slide.title.length + 1} brush />
              </span>
            </span>
          </Tag>
        );
      })}
    </div>
  );
}

// A line as words (never broken inside) and letters, each letter with its own delay. `start` is the
// number of letters before this line, so the gold part follows the white.
function Letters({ text, start, brush = false }: { text: string; start: number; brush?: boolean }) {
  const words = text.split(" ");
  const starts = letterStarts(words, start);
  return words.map((word, wordIndex) => (
    <Fragment key={`${word}-${wordIndex}`}>
      {wordIndex > 0 ? " " : null}
      <span className="inline-block whitespace-nowrap">
        {[...word].map((letter, letterIndex) => (
          <span key={letterIndex} className="hero-letter inline-block" style={delayFor(starts[wordIndex] + letterIndex)}>
            {letter}
          </span>
        ))}
        {brush && wordIndex === words.length - 1 ? (
          <span className="hero-letter ml-3 inline-block" style={delayFor(start + text.length + 1)}>
            <BrushMark width={56} className="inline-block h-[0.8em] w-auto align-[-0.05em] text-accent" />
          </span>
        ) : null}
      </span>
    </Fragment>
  ));
}

const delayFor = (letterNumber: number) => ({ animationDelay: `${letterNumber * LETTER_STEP_MS}ms` });
