import { parseKey } from "./comboKey";
import { INGREDIENT_BY_ID } from "./ingredients";
import type { Dish } from "./types";

export type Units = "metric" | "cups";

/** One portion of a food in a dish that serves 2. Typical kitchen conversions. */
type Measure = {
  /** Grams (or millilitres when `liquid`) for one portion. */
  g: number;
  /** US cups for one portion. Omit for foods you count instead. */
  cup?: number;
  liquid?: boolean;
  /** Foods you count: items in one portion, and the singular and plural noun. */
  count?: { n: number; one: string; many: string };
};

const MEASURE: Record<string, Measure> = {
  tomato: { g: 150, cup: 1 },
  onion: { g: 110, cup: 1 },
  garlic: { g: 12, count: { n: 4, one: "clove", many: "cloves" } },
  spinach: { g: 60, cup: 2 },
  potato: { g: 200, cup: 4 / 3 },
  carrot: { g: 120, cup: 1 },
  rice: { g: 185, cup: 1 },
  flour: { g: 125, cup: 1 },
  pasta: { g: 200, cup: 2 },
  egg: { g: 100, count: { n: 2, one: "egg", many: "eggs" } },
  chicken: { g: 250, cup: 1.75 },
  fish: { g: 200, cup: 1.5 },
  lentils: { g: 100, cup: 0.5 },
  paneer: { g: 200, cup: 1.5 },
  milk: { g: 240, cup: 1, liquid: true },
  butter: { g: 28, cup: 0.125 },
  banana: { g: 240, count: { n: 2, one: "banana", many: "bananas" } },
  lemon: { g: 30, count: { n: 1, one: "lemon", many: "lemons" } },
  chili: { g: 10, count: { n: 2, one: "chili", many: "chilies" } },
  chocolate: { g: 85, cup: 0.5 },
};

const FRACTIONS: [number, string][] = [
  [0, ""],
  [0.25, "¼"],
  [1 / 3, "⅓"],
  [0.5, "½"],
  [2 / 3, "⅔"],
  [0.75, "¾"],
  [1, ""],
];

function fraction(value: number): string {
  const whole = Math.floor(value);
  const rest = value - whole;
  let best = FRACTIONS[0];
  for (const f of FRACTIONS) if (Math.abs(f[0] - rest) < Math.abs(best[0] - rest)) best = f;
  const w = whole + (best[0] === 1 ? 1 : 0);
  const frac = best[0] === 1 ? "" : best[1];
  if (w === 0) return frac || "0";
  return frac ? `${w}${frac}` : `${w}`;
}

function cupsText(cups: number): string {
  // Under a quarter cup, tablespoons read better than a sliver of a cup.
  if (cups < 0.25) {
    const tbsp = Math.max(0.5, Math.round(cups * 32) / 2);
    return `${tbsp % 1 ? `${Math.floor(tbsp) || ""}½` : tbsp} tbsp`;
  }
  const text = fraction(cups);
  return `${text} ${cups > 1 ? "cups" : "cup"}`;
}

/** The amount of one food for `qty` portions, e.g. "370 g" or "2 cups". */
export function formatAmount(id: string, qty: number, units: Units): string {
  const m = MEASURE[id];
  if (!m) return "";
  const grams = `${Math.round(m.g * qty)} ${m.liquid ? "ml" : "g"}`;
  if (m.count) {
    const n = m.count.n * qty;
    const noun = n === 1 ? m.count.one : m.count.many;
    return units === "metric" ? `${n} ${noun} (${grams})` : `${n} ${noun}`;
  }
  if (units === "metric" || m.cup === undefined) return grams;
  return cupsText(m.cup * qty);
}

export type IngredientLine = { id: string; name: string; amount: string };

export function ingredientLines(comboKey: string, units: Units): IngredientLine[] {
  return parseKey(comboKey).map((p) => ({
    id: p.id,
    name: INGREDIENT_BY_ID.get(p.id)?.name ?? p.id,
    amount: formatAmount(p.id, p.qty, units),
  }));
}

export function recipeFileName(dish: Dish): string {
  const slug = dish.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "recipe"}.txt`;
}

/** The recipe as plain text, ready to save or print. */
export function recipeText(dish: Dish, units: Units): string {
  const lines = [dish.name, `${dish.cuisine} · ${dish.method} · Health grade ${dish.stats.grade}`, "", dish.flavor, ""];
  if (!dish.isDubious) {
    lines.push("Ingredients (serves 2)");
    for (const l of ingredientLines(dish.comboKey, units)) lines.push(`- ${l.amount} ${l.name.toLowerCase()}`);
    lines.push("");
  }
  if (dish.steps.length > 0) {
    lines.push("Method");
    dish.steps.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
    lines.push("");
  }
  lines.push("Cooked in Simmer");
  return lines.join("\n");
}
