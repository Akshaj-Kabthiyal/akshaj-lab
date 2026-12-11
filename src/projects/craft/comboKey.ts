import { INGREDIENT_BY_ID, MAX_POT } from "./ingredients";

/**
 * Canonical cache key for a pot: ids lowercased, deduped and sorted, so
 * "tomato + egg" and "egg + tomato" hit the same cached dish.
 */
export function comboKey(ids: readonly string[]): string {
  return [...new Set(ids.map((id) => id.trim().toLowerCase()))].sort().join("+");
}

/** Returns the normalized id list, or null if anything is unknown or the pot is empty/overfull. */
export function parseCombo(ids: unknown): string[] | null {
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_POT) return null;
  if (!ids.every((id) => typeof id === "string")) return null;
  const key = comboKey(ids as string[]);
  const list = key.split("+");
  return list.every((id) => INGREDIENT_BY_ID.has(id)) ? list : null;
}

/** FNV-1a: tiny, stable string hash used for deterministic "luck". */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
