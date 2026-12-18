/**
 * The records a `documents/lookup` answer holds. The server sends each record as JSON text, and
 * "" for a key no record has; a page reads a result's `document` as an object (its fields, its
 * highlights), so the text is parsed here, once, for every caller of the lookup. A record that is
 * already an object is kept as it is; one that is missing or not JSON is null.
 */
export function recordsOfLookup(list: unknown): unknown[] {
  if (!Array.isArray(list)) return [];
  return list.map(raw => {
    if (typeof raw !== 'string') return raw ?? null;
    if (raw === '') return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  });
}
