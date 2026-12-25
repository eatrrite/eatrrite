/** First letter of each word, at most 2 ("Mukta Patil" gives "MP"). */
export function getInitials(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
