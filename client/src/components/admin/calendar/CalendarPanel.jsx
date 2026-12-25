import { cn } from "cn";

/** Shared white card shell for calendar left/right panels. */
export function CalendarPanel({ children, className }) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5",
        className,
      )}
    >
      {children}
    </section>
  );
}
