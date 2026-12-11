import type { Transition } from "motion/react";

/*
 * One motion vocabulary for Simmer. Springs for anything the player moves or
 * triggers, so it has weight; CSS keeps the ambient loops (fire, steam, bob).
 */
export const spring = {
  /** UI: buttons, chips, small shifts. */
  snappy: { type: "spring", stiffness: 520, damping: 34, mass: 0.8 },
  /** Landings: food hitting the broth, the pot squashing. */
  bouncy: { type: "spring", stiffness: 380, damping: 15, mass: 0.9 },
  /** Reveals: the plate rising out of the steam. */
  soft: { type: "spring", stiffness: 140, damping: 14, mass: 1 },
} satisfies Record<string, Transition>;

export type Point = { x: number; y: number };

/**
 * Keyframes for a lobbed flight from `from` to `to` (viewport px, as offsets
 * from `from`). The middle keyframe rises above the straight line so the food
 * travels in an arc instead of sliding.
 */
export function arc(from: Point, to: Point, lift = 70) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return {
    x: [0, dx * 0.5, dx],
    y: [0, Math.min(0, dy) * 0.5 - lift, dy],
  };
}
