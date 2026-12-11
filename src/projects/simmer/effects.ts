import { comboKey, hash, type PotItem } from "./comboKey";
import { INGREDIENT_BY_ID } from "./ingredients";
import type { Effect, EffectId, Grade, Ingredient, Method, Stats } from "./types";

/*
 * Dish stats are computed here from fixed ingredient data, never by the LLM,
 * so the model can't inflate a dish and the same pot always scores the same.
 */

const METHOD_MODIFIER: Record<Method, number> = {
  raw: 0,
  steamed: 0.5,
  boiled: 0.3,
  simmered: 0.3,
  stewed: 0.2,
  roasted: 0.1,
  grilled: 0.2,
  blended: 0.2,
  baked: 0,
  sauteed: -0.2,
  fried: -1,
};

export const EFFECT_INFO: Record<EffectId, { label: string; emoji: string; blurb: string }> = {
  hearty: { label: "Hearty", emoji: "🍽️", blurb: "Keeps you full for longer." },
  energized: { label: "Energized", emoji: "⚡", blurb: "Steady energy, no crash." },
  fresh: { label: "Fresh", emoji: "🌿", blurb: "Packed with fruit and veg." },
  comfort: { label: "Comfort", emoji: "🛋️", blurb: "A treat. Good for the soul, less for the body." },
  spicy: { label: "Spicy Kick", emoji: "🔥", blurb: "Wakes you right up." },
  glow: { label: "Glow", emoji: "✨", blurb: "Rare: a genuinely great, balanced plate." },
};

function toGrade(score: number): Grade {
  if (score >= 80) return "A";
  if (score >= 60) return "B";
  if (score >= 40) return "C";
  if (score >= 20) return "D";
  return "E";
}

const potency = (n: number) => Math.max(1, Math.min(3, n)) as 1 | 2 | 3;

export function computeStats(pot: readonly PotItem[], method: Method, isDubious: boolean, variant: number): Stats {
  if (isDubious) return { score: 0, grade: "E", effects: [], chefsTouch: false };

  // A bigger portion weighs more: 3 garlic count three times in the average and in every effect.
  const entries = pot
    .map((p) => ({ ing: INGREDIENT_BY_ID.get(p.id), qty: p.qty }))
    .filter((e): e is { ing: Ingredient; qty: number } => !!e.ing);
  const items = entries.map((e) => e.ing);
  const categories = new Set(items.map((i) => i.category));
  const count = (pred: (i: Ingredient) => boolean) =>
    entries.filter((e) => pred(e.ing)).reduce((sum, e) => sum + e.qty, 0);

  const totalQty = entries.reduce((sum, e) => sum + e.qty, 0);
  const base = entries.reduce((sum, e) => sum + e.ing.health * e.qty, 0) / totalQty;
  const variety = Math.min(1, 0.3 * (categories.size - 1));
  const value = Math.max(1, Math.min(5, base + METHOD_MODIFIER[method] + variety));
  const score = Math.round(((value - 1) / 4) * 100);
  const grade = toGrade(score);

  const effects: Effect[] = [];
  const hearty = count((i) => i.category === "protein" || i.category === "grain" || i.tags.includes("filling"));
  if (hearty) effects.push({ id: "hearty", potency: potency(hearty) });
  const energy = count((i) => i.category === "grain" || i.category === "fruit");
  if (energy && score >= 40) effects.push({ id: "energized", potency: potency(energy) });
  const fresh = count((i) => i.category === "veg" || i.category === "fruit");
  if (fresh >= 2) effects.push({ id: "fresh", potency: potency(fresh - 1) });
  const comfort = count((i) => i.category === "fat" || i.category === "sweet") + (method === "fried" ? 1 : 0);
  if (comfort) effects.push({ id: "comfort", potency: potency(comfort) });
  const spicy = count((i) => i.tags.includes("spicy"));
  if (spicy) effects.push({ id: "spicy", potency: potency(spicy) });
  if (grade === "A" && categories.size >= 3) effects.push({ id: "glow", potency: 1 });

  // Chef's Touch: a deterministic ~5% "critical cook" that boosts the strongest effect.
  const chefsTouch = effects.length > 0 && hash(`${comboKey(pot)}#${variant}`) % 100 < 5;
  if (chefsTouch) {
    const top = effects.reduce((a, b) => (b.potency > a.potency ? b : a));
    top.potency = potency(top.potency + 1);
  }

  return { score, grade, effects, chefsTouch };
}
