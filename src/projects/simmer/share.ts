import { comboKey, parseCombo } from "./comboKey";
import { MAX_VARIANTS } from "./ingredients";

/**
 * Share links look like /simmer/d/egg.garlic-3.tomato_2: foods joined by ".",
 * a portion after "-", and the variant after "_". It is the cache key made
 * URL-friendly, and only the canonical spelling is accepted so each dish has
 * exactly one URL.
 */
export function dishSlug(key: string, variant: number): string {
  return `${key.replace(/\+/g, ".").replace(/:/g, "-")}_${variant}`;
}

export function parseSlug(slug: string): { key: string; variant: number } | null {
  const [body, v, extra] = slug.split("_");
  if (!body || extra !== undefined) return null;
  const variant = Number(v);
  if (!Number.isInteger(variant) || variant < 1 || variant > MAX_VARIANTS) return null;
  const key = body.replace(/\./g, "+").replace(/-/g, ":");
  const items = parseCombo(key.split("+"));
  if (!items || comboKey(items) !== key) return null;
  return { key, variant };
}
