/** A list of texts as dropdown options, where the value is also the label. */
export function toOptions(values) {
  return values.map((value) => ({ value, label: value }));
}
