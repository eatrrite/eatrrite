// "Asha Rao" → "Asha", for greetings in emails and WhatsApp messages. Empty stays empty.
export function firstName(name: string): string {
  const [first] = name.trim().split(/\s+/);
  return first ?? "";
}

/** First letter of each word, at most 2 ("Mukta Patil" gives "MP"). */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
