import { format, parseISO } from "date-fns";

const stamp = (iso: string) => format(parseISO(iso), "MMM d, yyyy");

// "Added Nov 9, 2026 · Updated Nov 12, 2026", at the bottom of a details card.
export function RecordDates({ createdAt, updatedAt }: { createdAt: string; updatedAt: string }) {
  return (
    <p className="text-xs text-muted-foreground">
      Added {stamp(createdAt)} · Updated {stamp(updatedAt)}
    </p>
  );
}
