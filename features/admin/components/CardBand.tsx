import type { ReactNode } from "react";

// The teal band with a gold glow across the top of an admin card. The card clips it
// (overflow-hidden) and has p-5, which the negative margins cancel.
export function CardBand({ children }: { children: ReactNode }) {
  return (
    <div className="relative -mx-5 -mt-5 flex items-center gap-3.5 overflow-hidden rounded-t-2xl bg-linear-to-br from-primary to-primary-dark p-5 text-white">
      <div aria-hidden className="absolute -top-10 -right-8 size-32 rounded-full bg-accent/20 blur-2xl" />
      {children}
    </div>
  );
}
