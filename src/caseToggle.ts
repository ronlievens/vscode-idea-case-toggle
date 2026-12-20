/**
 * Maps every character on its own and keeps the original character when the
 * mapping would change the string length (e.g. "ß".toUpperCase() === "SS").
 * This mirrors Java's Character.toUpperCase/toLowerCase, which IDEA uses, and
 * guarantees that toggling never shifts offsets, so selections stay valid.
 */
function mapCharacters(text: string, map: (character: string) => string): string {
  let result = '';
  for (const character of text) {
    const mapped = map(character);
    result += mapped.length === character.length ? mapped : character;
  }
  return result;
}

export function toggleCase(text: string): string {
  const upper = mapCharacters(text, (character) => character.toUpperCase());
  const lower = mapCharacters(text, (character) => character.toLowerCase());
  const isUppercase = text === upper && text !== lower;
  return isUppercase ? lower : upper;
}

export interface OffsetRange {
  start: number;
  end: number;
}

/**
 * Drops ranges that overlap an earlier range in the list (and exact duplicates).
 * VS Code rejects an edit batch with overlapping ranges, which happens when a
 * caret's word range overlaps another selection inside the same word.
 */
export function dropOverlapping<T extends OffsetRange>(ranges: T[]): T[] {
  const accepted: T[] = [];
  for (const range of ranges) {
    const overlaps = accepted.some(
      (other) => range.start < other.end && other.start < range.end,
    );
    const duplicate = accepted.some(
      (other) => other.start === range.start && other.end === range.end,
    );
    if (!overlaps && !duplicate) {
      accepted.push(range);
    }
  }
  return accepted;
}
