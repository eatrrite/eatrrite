import { ICON_TONES, type IconTone } from "@/features/admin/constants/styles";
import { getInitials } from "@/features/admin/utils/display";
import { cn } from "cn";

const TONE_ORDER: IconTone[] = ["teal", "gold", "leaf", "coral"];

// Same name always gets the same colour, so people are easy to spot in lists.
const toneFor = (name: string) =>
  TONE_ORDER[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TONE_ORDER.length];

type DashboardAvatarProps = {
  name: string;
  className?: string;
  /** Colour classes to use instead of the name's colour (an appointment's status tone). */
  toneClass?: string;
};

export function DashboardAvatar({ name, className, toneClass }: DashboardAvatarProps) {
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
