import type { Ingredient } from "./types";

/**
 * The pantry. Real foods only. Ids are stable: they form cache keys in the
 * database, so rename `name` freely but never change an `id`.
 */
export const INGREDIENTS: readonly Ingredient[] = [
  { id: "tomato", name: "Tomato", emoji: "🍅", category: "veg", health: 5, tags: [], rarity: "common" },
  { id: "onion", name: "Onion", emoji: "🧅", category: "veg", health: 4, tags: ["aromatic"], rarity: "common" },
  { id: "garlic", name: "Garlic", emoji: "🧄", category: "spice", health: 4, tags: ["aromatic"], rarity: "common" },
  { id: "spinach", name: "Spinach", emoji: "🥬", category: "veg", health: 5, tags: ["leafy"], rarity: "common" },
  { id: "potato", name: "Potato", emoji: "🥔", category: "veg", health: 3, tags: ["filling"], rarity: "common" },
  { id: "carrot", name: "Carrot", emoji: "🥕", category: "veg", health: 5, tags: [], rarity: "common" },
  { id: "rice", name: "Rice", emoji: "🍚", category: "grain", health: 3, tags: ["filling"], rarity: "common" },
  { id: "flour", name: "Flour", emoji: "🌾", category: "grain", health: 2, tags: [], rarity: "common" },
  { id: "pasta", name: "Pasta", emoji: "🍝", category: "grain", health: 3, tags: ["filling"], rarity: "common" },
  { id: "egg", name: "Egg", emoji: "🥚", category: "protein", health: 4, tags: [], rarity: "common" },
  { id: "chicken", name: "Chicken", emoji: "🍗", category: "protein", health: 4, tags: ["meat"], rarity: "common" },
  { id: "fish", name: "Fish", emoji: "🐟", category: "protein", health: 5, tags: ["seafood"], rarity: "common" },
  { id: "lentils", name: "Lentils", emoji: "🫘", category: "protein", health: 5, tags: ["filling"], rarity: "common" },
  { id: "paneer", name: "Paneer", emoji: "🧀", category: "dairy", health: 3, tags: ["filling"], rarity: "common" },
  { id: "milk", name: "Milk", emoji: "🥛", category: "dairy", health: 3, tags: [], rarity: "common" },
  { id: "butter", name: "Butter", emoji: "🧈", category: "fat", health: 1, tags: [], rarity: "common" },
  { id: "banana", name: "Banana", emoji: "🍌", category: "fruit", health: 4, tags: [], rarity: "common" },
  { id: "lemon", name: "Lemon", emoji: "🍋", category: "fruit", health: 4, tags: ["sour"], rarity: "common" },
  { id: "chili", name: "Chili", emoji: "🌶️", category: "spice", health: 4, tags: ["spicy"], rarity: "common" },
  { id: "chocolate", name: "Chocolate", emoji: "🍫", category: "sweet", health: 1, tags: [], rarity: "common" },
];

export const INGREDIENT_BY_ID: ReadonlyMap<string, Ingredient> = new Map(INGREDIENTS.map((i) => [i.id, i]));

export const MAX_POT = 5;
/** Most of one food the pot takes. 1 = a normal portion, 2 = a lot, 3 = the star of the dish. */
export const MAX_QTY = 3;
export const MAX_VARIANTS = 3;
