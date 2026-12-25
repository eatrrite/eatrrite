"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes } from "react";
import { cn } from "cn";
import { REVEAL_MARGIN } from "@/constants/motion";

type BlurInProps = Omit<HTMLAttributes<HTMLElement>, "style"> & {
  /** The tag to draw, such as "li" inside a list. */
  as?: ElementType;
  /** Seconds to wait once on screen. */
  delay?: number;
  /** How far into the screen the element must be (an IntersectionObserver margin). */
  margin?: string;
};

// The site's scroll reveal: once on screen, the element rises, fades in and sharpens. With
// "reduce motion" on, the .appear rule in globals.css shows it at once.
export function BlurIn({ as: Tag = "div", delay = 0, margin = REVEAL_MARGIN, className, ...props }: BlurInProps) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setShown(true);
        observer.disconnect();
      },
      { rootMargin: margin },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [margin]);

  const look: CSSProperties = shown
    ? { opacity: 1, transform: "none", filter: "blur(0px)" }
    : { opacity: 0, transform: "translateY(24px)", filter: "blur(8px)" };

  return <Tag ref={ref} className={cn("appear", className)} style={{ ...look, transitionDelay: `${delay}s` }} {...props} />;
}
