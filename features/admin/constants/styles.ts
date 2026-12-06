// The admin's shared looks: badge tones, icon chip tones and the shell's entrance motion.

/** Shared badge looks: every status maps onto one of these. */
export const STATUS_TONES = {
  success: "bg-accent-green/15 text-primary",
  active: "bg-primary/10 text-primary",
  pending: "bg-accent/25 text-ink",
  muted: "bg-pill text-muted-foreground",
  danger: "bg-alert-bg text-alert-text",
} as const;

export type StatusTone = keyof typeof STATUS_TONES;

export const STATUS_BADGE_BASE =
  "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-body font-medium whitespace-nowrap sm:px-3 sm:py-1 sm:text-xs";

/**
 * Icon chip colours for admin cards, taken from the sidebar illustration:
 * teal coat, gold plate, fresh leaf, tomato. Only existing theme tokens.
 */
export const ICON_TONES = {
  teal: "bg-primary/10 text-primary",
  gold: "bg-accent/25 text-ink",
  leaf: "bg-accent-green/15 text-primary",
  coral: "bg-alert-bg text-alert-text",
} as const;

export type IconTone = keyof typeof ICON_TONES;

const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const SHELL_SIDEBAR_MOTION = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.38, ease: MOTION_EASE },
};

export const SHELL_HEADER_MOTION = {
  initial: { opacity: 0, y: -14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.38, ease: MOTION_EASE, delay: 0.06 },
};
