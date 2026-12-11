import { INGREDIENT_BY_ID, MAX_POT, MAX_QTY } from "./ingredients";

/** One food in the pot and how much of it (1 to MAX_QTY). */
export type PotItem = { id: string; qty: number };

/**
 * Canonical cache key for a pot: foods sorted by id, joined with "+", and a
 * ":qty" suffix only when the portion is above 1. So "a + b" and "b + a" hit
 * the same cached dish, and pots from before portions existed keep their keys.
 */
export function comboKey(items: readonly PotItem[]): string {
  return [...items]
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((i) => (i.qty > 1 ? `${i.id}:${i.qty}` : i.id))
    .join("+");
}

/** Reads a stored key ("garlic:3+onion") back into items. */
export function parseKey(key: string): PotItem[] {
  return key.split("+").map((token) => {
    const [id, q] = token.split(":");
    return { id, qty: q ? Number(q) : 1 };
  });
}

/**
 * Validates the client's pot. Each entry is "id" or "id:qty". Returns the
 * normalized items, or null if anything is unknown, repeated, out of range, or
 * the pot is empty/overfull.
 */
export function parseCombo(raw: unknown): PotItem[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_POT) return null;
  const seen = new Set<string>();
  const items: PotItem[] = [];
  for (const token of raw) {
    if (typeof token !== "string" || token.length > 40) return null;
    const [rawId, rawQty, extra] = token.trim().toLowerCase().split(":");
    if (extra !== undefined || !INGREDIENT_BY_ID.has(rawId) || seen.has(rawId)) return null;
    const qty = rawQty === undefined ? 1 : Number(rawQty);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null;
    seen.add(rawId);
    items.push({ id: rawId, qty });
  }
  return [...items].sort((a, b) => (a.id < b.id ? -1 : 1));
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
