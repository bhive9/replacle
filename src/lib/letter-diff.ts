/** Index of the one changed letter, or -1 when the words are not one hop apart. */
export function changedLetterIndex(previous: string, current: string): number {
  if (!previous || previous.length !== current.length) return -1;
  let diff = -1;
  for (let i = 0; i < current.length; i++) {
    if (previous[i] !== current[i]) {
      if (diff !== -1) return -1;
      diff = i;
    }
  }
  return diff;
}