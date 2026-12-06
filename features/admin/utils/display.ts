// Small display helpers used across the admin screens.

/** "1 lead", "3 leads". */
export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  const word = count === 1 ? singular : pluralForm;
  return `${count} ${word}`;
}

/** First letter of each word, at most 2 ("Mukta Patil" gives "MP"). */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words
    .map((word) => word[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** Scales column widths so they always total exactly 100%. */
export function normalizeColumnWidths(widths: number[]): number[] {
  const total = widths.reduce((sum, width) => sum + width, 0);
  if (total > 0) return widths.map((width) => (width / total) * 100);
  const even = 100 / Math.max(widths.length, 1);
  return widths.map(() => even);
}
