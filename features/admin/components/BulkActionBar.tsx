import type { ReactNode } from "react";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { plural } from "@/utils/plural";

type BulkActionBarProps = {
  count: number;
  /** What one row is called, e.g. "lead". */
  noun: string;
  onClear: () => void;
  children: ReactNode;
};

// Stays at the bottom of the screen while rows are ticked. Nothing shows when none are.
export function BulkActionBar({ count, noun, onClear, children }: BulkActionBarProps) {
  if (count === 0) return null;

  return (
    <div
      role="toolbar"
      aria-label="Bulk actions"
      className="sticky bottom-0 z-20 mx-auto flex w-full max-w-xl flex-col gap-2 rounded-2xl border border-border bg-card/95 py-2.5 pr-2.5 pl-3 text-foreground shadow-toolbar backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:gap-3"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Clear selection" onClick={onClear} className="text-muted-foreground">
          <XIcon />
        </Button>
        <p className="truncate text-sm font-semibold" aria-live="polite">{plural(count, noun)} selected</p>
      </div>
      <div className="flex items-center gap-2 *:flex-1 sm:shrink-0 sm:*:flex-none">{children}</div>
    </div>
  );
}
