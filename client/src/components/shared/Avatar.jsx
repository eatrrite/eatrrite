import { ICON_TONES } from "@/constants/admin/styles";
import { getInitials } from "@/utils/shared/name";
import { cn } from "cn";

const TONE_ORDER = ["teal", "gold", "leaf", "coral"];

// Same name always gets the same colour, so people are easy to spot in lists.
const toneFor = (name) =>
  TONE_ORDER[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TONE_ORDER.length];

export function Avatar({ name, className, toneClass }) {
  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full font-heading text-xs font-bold ring-2 ring-white shadow-xs",
        toneClass ?? ICON_TONES[toneFor(name)],
        className,
      )}
      aria-hidden
    >
      {getInitials(name)}
    </span>
  );
}
