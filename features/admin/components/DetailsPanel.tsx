import type { ReactNode, Ref } from "react";

const DESKTOP_WIDTH = 1024; // lg

// The details card beside a list. From lg up it stays in view below the filters and scrolls inside
// when it is taller than the screen. Below lg it sits under the list.
export function DetailsPanel({ ref, children }: { ref: Ref<HTMLDivElement>; children: ReactNode }) {
  return (
    <div
      ref={ref}
      className="min-w-0 scroll-mt-36 self-start lg:sticky lg:top-20 lg:max-h-[calc(100dvh-11.5rem)] lg:overflow-y-auto lg:rounded-2xl xl:top-12 xl:max-h-[calc(100dvh-9.5rem)]"
    >
      {children}
    </div>
  );
}

// After a row is picked. Phones: scroll down to the details, which are under the list. Desktop:
// show them from the top.
export function showDetails(panel: HTMLDivElement | null) {
  if (!panel) return;
  panel.scrollTo({ top: 0 });
  if (window.innerWidth < DESKTOP_WIDTH) panel.scrollIntoView({ behavior: "smooth", block: "start" });
}
