import { hash } from "./comboKey";
import { INGREDIENT_BY_ID } from "./ingredients";
import type { Category, EffectId } from "./types";

/*
 * The pot draws a kolam: one ring of motifs plus a rosette line per food.
 * Everything here is deterministic. A ring's radius, fold count and phase come
 * from the food's own id (never from its position in the pot), so adding a food
 * never moves the rings already drawn, and the same set always draws the same
 * pattern. Order in the pot does not matter.
 */

export type Pigment = "flour" | "turmeric" | "kumkum" | "leaf" | "indigo";
export type Motif = "petal" | "dot" | "grain" | "diamond" | "ring" | "crescent" | "cross" | "trio";

export const CATEGORY_PIGMENT: Record<Category, Pigment> = {
  veg: "leaf",
  fruit: "turmeric",
  grain: "flour",
  protein: "kumkum",
  dairy: "indigo",
  fat: "turmeric",
  sweet: "indigo",
  spice: "kumkum",
};

export const CATEGORY_MOTIF: Record<Category, Motif> = {
  veg: "petal",
  fruit: "dot",
  grain: "grain",
  protein: "diamond",
  dairy: "ring",
  fat: "crescent",
  sweet: "cross",
  spice: "trio",
};

export const EFFECT_PIGMENT: Record<EffectId, Pigment> = {
  hearty: "kumkum",
  energized: "turmeric",
  fresh: "leaf",
  comfort: "indigo",
  spicy: "kumkum",
  glow: "flour",
};

/** Motifs that read better as solid powder than as an outline. */
const FILLED: ReadonlySet<Motif> = new Set(["petal", "dot", "diamond", "trio"]);

export type KolamLayer = {
  id: string;
  pigment: Pigment;
  filled: boolean;
  /** SVG path data for the rosette line (drawn in with pathLength = 1). */
  wave: string;
  /** SVG path data for every motif around the ring. */
  motif: string;
  rotation: number;
};

type Pt = [number, number];

const r2 = (n: number) => Math.round(n * 100) / 100;
const rad = (deg: number) => (deg * Math.PI) / 180;
/** Polar to cartesian, 0 degrees at the top. */
const pt = (r: number, deg: number): Pt => [r2(r * Math.sin(rad(deg))), r2(-r * Math.cos(rad(deg)))];
const tangent = (deg: number): Pt => [Math.cos(rad(deg)), Math.sin(rad(deg))];
const add = (p: Pt, t: Pt, k: number): Pt => [r2(p[0] + t[0] * k), r2(p[1] + t[1] * k)];
const P = (p: Pt) => `${p[0]} ${p[1]}`;
const dotPath = ([x, y]: Pt, r: number) => `M${r2(x - r)} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

function motifAt(m: Motif, r: number, a: number): string {
  const mid = pt(r, a);
  const t = tangent(a);
  switch (m) {
    case "petal":
      return `M${P(pt(r - 5, a))}Q${P(add(mid, t, 4))} ${P(pt(r + 5, a))}Q${P(add(mid, t, -4))} ${P(pt(r - 5, a))}Z`;
    case "dot":
      return dotPath(mid, 2.1);
    case "grain":
      return `M${P(pt(r - 3, a))}L${P(pt(r + 3, a))}`;
    case "diamond":
      return `M${P(pt(r - 4, a))}L${P(add(mid, t, 3))}L${P(pt(r + 4, a))}L${P(add(mid, t, -3))}Z`;
    case "ring":
      return dotPath(mid, 2.9);
    case "crescent":
      return `M${P(pt(r, a - 7))}A${r} ${r} 0 0 1 ${P(pt(r, a + 7))}`;
    case "cross":
      return `M${P(pt(r - 3, a))}L${P(pt(r + 3, a))}M${P(add(mid, t, 3))}L${P(add(mid, t, -3))}`;
    case "trio":
      return [-4, 0, 4].map((o) => dotPath(pt(r + o, a), 1.2)).join("");
  }
}

function rosette(r: number, folds: number): string {
  const pts: string[] = [];
  for (let d = 0; d < 360; d += 3) {
    const rr = r + 3 * Math.sin(rad(d * folds));
    pts.push(P(pt(rr, d)));
  }
  return `M${pts.join("L")}Z`;
}

const FOLDS = [6, 8, 10, 12] as const;

export function buildKolam(ids: readonly string[], variant = 1): KolamLayer[] {
  const layers: KolamLayer[] = [];
  for (const id of [...new Set(ids)].sort()) {
    const ing = INGREDIENT_BY_ID.get(id);
    if (!ing) continue;
    const h = hash(id);
    const folds = FOLDS[h % FOLDS.length];
    const radius = 17 + (Math.floor(h / 7) % 5) * 13;
    const motif = CATEGORY_MOTIF[ing.category];
    const step = 360 / folds;
    let d = "";
    for (let k = 0; k < folds; k++) d += motifAt(motif, radius, k * step);
    layers.push({
      id,
      pigment: CATEGORY_PIGMENT[ing.category],
      filled: FILLED.has(motif),
      wave: rosette(radius, folds),
      motif: d,
      rotation: hash(`${id}:${variant}`) % 360,
    });
  }
  return layers;
}

/** Hex lattice of dots (pulli) inside the pot, one path with round-capped zero-length segments. */
export const LATTICE_PATH = (() => {
  let d = "";
  for (let row = -7; row <= 7; row++) {
    const y = row * 11;
    const off = Math.abs(row) % 2 ? 5.5 : 0;
    for (let x = -88; x <= 88; x += 11) {
      const px = x + off;
      if (px * px + y * y < 80 * 80) d += `M${px} ${y}h.01`;
    }
  }
  return d;
})();
