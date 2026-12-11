import type { Category, EffectId } from "./types";

/** Warm cottage colours. Hex (not CSS vars) so the pot can average them into a broth colour. */
export const CATEGORY_COLOR: Record<Category, string> = {
  veg: "#86a95c",
  fruit: "#e3b33f",
  grain: "#d9c394",
  protein: "#cc6a4c",
  dairy: "#eadfc2",
  fat: "#e9c95a",
  sweet: "#8f5d46",
  spice: "#d4532f",
};

export const EFFECT_COLOR: Record<EffectId, string> = {
  hearty: "#cc6a4c",
  energized: "#e3b33f",
  fresh: "#86a95c",
  comfort: "#c98fa2",
  spicy: "#d4532f",
  glow: "#f3da8e",
};

/** Average a list of #rrggbb colours. Empty list gives plain water. */
export function blend(colors: readonly string[], fallback = "#6f8a8f"): string {
  if (colors.length === 0) return fallback;
  const sum = [0, 0, 0];
  for (const c of colors) {
    for (let i = 0; i < 3; i++) sum[i] += parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  }
  return `#${sum.map((v) => Math.round(v / colors.length).toString(16).padStart(2, "0")).join("")}`;
}
