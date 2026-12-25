// The position of each word's first letter in a line, counting the spaces between words. `from` is
// the count before the line: letterStarts(["Eat", "well"], 10) is [10, 14].
export function letterStarts(words: string[], from: number): number[] {
  return words.map((_, index) => from + words.slice(0, index).reduce((count, word) => count + word.length + 1, 0));
}
