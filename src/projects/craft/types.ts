export type Category =
  | "veg"
  | "fruit"
  | "grain"
  | "protein"
  | "dairy"
  | "fat"
  | "sweet"
  | "spice";

export type Rarity = "common" | "uncommon" | "rare";

export type Ingredient = {
  id: string;
  name: string;
  emoji: string;
  category: Category;
  /** 1 (treat) to 5 (very wholesome). Drives the dish's health score. */
  health: 1 | 2 | 3 | 4 | 5;
  tags: readonly string[];
  rarity: Rarity;
};

export const METHODS = ["raw", "steamed", "boiled", "simmered", "stewed", "grilled", "roasted", "baked", "sauteed", "fried", "blended"] as const;
export type Method = (typeof METHODS)[number];

export type Grade = "A" | "B" | "C" | "D" | "E";

export type EffectId = "hearty" | "energized" | "fresh" | "comfort" | "spicy" | "glow";

export type Effect = { id: EffectId; potency: 1 | 2 | 3 };

export type Stats = {
  score: number;
  grade: Grade;
  effects: Effect[];
  chefsTouch: boolean;
};

/** A cooked dish as the client sees it. */
export type Dish = {
  id: string;
  comboKey: string;
  variant: number;
  name: string;
  emoji: string;
  cuisine: string;
  method: Method;
  steps: string[];
  flavor: string;
  isDubious: boolean;
  stats: Stats;
};

export type CookResponse =
  | { ok: true; dish: Dish; firstDiscovery: boolean }
  | { ok: false; error: "rate_limited" | "kitchen_closed" | "bad_input" | "server_error"; message: string };
