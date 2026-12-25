import type { ReactNode } from "react";
import { cn } from "cn";

type HeroMotionProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
};

// Page-load entrance (rise, fade, clear the blur) in plain CSS (.hero-rise in globals.css), so it
// runs as soon as the page is painted, with no script needed. `key` on it replays it.
export function HeroMotion({ children, className, delay = 0, y = 20 }: HeroMotionProps) {
  return (
    <div
      className={cn("hero-rise", className)}
      style={{ "--rise-y": `${y}px`, animationDelay: `${delay}s` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
