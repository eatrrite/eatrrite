/** A list of texts as dropdown options, where the value is also the label. */
export function toOptions<T extends string>(values: readonly T[]): { value: T; label: string }[] {
  return values.map((value) => ({ value, label: value }));
}
