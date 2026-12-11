import { hash } from "./comboKey";
import { INGREDIENT_BY_ID } from "./ingredients";
import type { Ingredient } from "./types";
import { blend, CATEGORY_COLOR } from "./palette";

export type HearthPhase = "idle" | "cooking" | "done";

const BUBBLES = [
  { x: 120, d: 0 },
  { x: 142, d: 0.5 },
  { x: 160, d: 0.2 },
  { x: 178, d: 0.8 },
  { x: 198, d: 0.35 },
  { x: 150, d: 1.1 },
];

const STEAM = [
  "M132 118 C120 100 144 90 132 70 C124 56 140 48 134 36",
  "M160 116 C148 98 172 86 160 66 C152 52 168 44 162 30",
  "M188 118 C176 100 200 90 188 70 C180 56 196 48 190 36",
];

/** Stable spot in the broth for a food: depends on the food's id only, so adding another never moves it. */
function spot(id: string) {
  const h = hash(id);
  return { x: 160 - 42 + (h % 85), y: 137 + ((h >> 8) % 7), delay: -((h >> 12) % 30) / 10 };
}

/**
 * The cottage hearth: a stone fireplace with a cast-iron pot hanging over the
 * fire. Foods dropped in float in the broth. Base styles are the finished
 * scene; the CSS only animates on top, so reduced motion still looks complete.
 */
export function Hearth({
  ids,
  phase = "idle",
  emoji,
  firstDiscovery = false,
  chefsTouch = false,
  bloomKey,
  label,
}: {
  ids: readonly string[];
  phase?: HearthPhase;
  /** The finished dish, shown on a plate lifting out of the pot. */
  emoji?: string;
  firstDiscovery?: boolean;
  chefsTouch?: boolean;
  /** Changing this replays the plate-lift. */
  bloomKey?: string;
  label: string;
}) {
  const foods = ids.map((id) => INGREDIENT_BY_ID.get(id)).filter((i): i is Ingredient => !!i);
  const broth = blend(foods.map((f) => CATEGORY_COLOR[f.category]));
  const cooking = phase === "cooking";
  const done = phase === "done";

  return (
    <svg
      viewBox="0 0 320 300"
      role="img"
      aria-label={label}
      className={`hearth${cooking ? " is-cooking" : ""}${done ? " is-done" : ""}`}
    >
      <defs>
        <radialGradient id="hearth-glow" cx="50%" cy="100%" r="70%">
          <stop offset="0" stopColor="#ff9a3c" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hearth-iron" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a221d" />
          <stop offset="0.35" stopColor="#4a3e36" />
          <stop offset="1" stopColor="#241d19" />
        </linearGradient>
      </defs>

      {/* stonework: a dashed fat stroke reads as stacked stones */}
      <path className="h-wall" d="M20 296 V112 Q20 18 160 18 Q300 18 300 112 V296 Z" />
      <path className="h-stones" d="M36 296 V114 Q36 34 160 34 Q284 34 284 114 V296" />
      <path className="h-inside" d="M52 296 V118 Q52 52 160 52 Q268 52 268 118 V296 Z" />
      <rect className="h-glow" x="52" y="120" width="216" height="176" fill="url(#hearth-glow)" />

      {/* fire */}
      <g className="h-fire">
        <rect className="h-log" x="108" y="268" width="104" height="13" rx="6.5" transform="rotate(-6 160 274)" />
        <rect className="h-log" x="108" y="268" width="104" height="13" rx="6.5" transform="rotate(6 160 274)" />
        <path className="h-flame h-flame-a" d="M160 272 C132 262 138 232 154 216 C152 236 170 238 166 218 C186 234 192 260 160 272 Z" />
        <path className="h-flame h-flame-b" d="M130 272 C116 262 122 244 132 234 C132 248 144 250 142 238 C154 250 150 264 130 272 Z" />
        <path className="h-flame h-flame-c" d="M192 272 C178 264 182 246 192 236 C192 250 204 250 202 240 C214 252 208 266 192 272 Z" />
        <path className="h-core" d="M160 272 C148 266 152 250 160 242 C170 252 172 266 160 272 Z" />
      </g>

      {/* crane + chain */}
      <path className="h-chain" d="M160 52 V122" />
      <circle className="h-hook" cx="160" cy="124" r="4" />

      {/* pot */}
      <g className="h-pot">
        <circle className="h-ear" cx="92" cy="146" r="6" />
        <circle className="h-ear" cx="228" cy="146" r="6" />
        <path className="h-body" d="M92 138 Q92 238 160 238 Q228 238 228 138 Z" fill="url(#hearth-iron)" />
        <ellipse className="h-rim-back" cx="160" cy="138" rx="68" ry="14" />
        <ellipse className="h-broth" cx="160" cy="138" rx="62" ry="11" style={{ fill: broth }} />
        <ellipse className="h-sheen" cx="160" cy="138" rx="62" ry="11" />

        {foods.map((f) => {
          const s = spot(f.id);
          return (
            <text
              key={f.id}
              className="h-food"
              x={s.x}
              y={s.y}
              style={{ animationDelay: `${s.delay}s` }}
            >
              {f.emoji}
            </text>
          );
        })}

        {cooking &&
          BUBBLES.map((b, i) => (
            <circle key={i} className="h-bubble" cx={b.x} cy="136" r="3" style={{ animationDelay: `${b.d}s` }} />
          ))}

        {/* front lip hides the bottom of the floating foods so they sit inside the pot */}
        <path className="h-lip" d="M92 138 Q92 152 160 152 Q228 152 228 138" />
        <path className="h-highlight" d="M106 160 Q108 212 140 228" />
      </g>

      {cooking && (
        <g className="h-steam" aria-hidden>
          {STEAM.map((d, i) => (
            <path key={i} d={d} style={{ animationDelay: `${i * 0.45}s` }} />
          ))}
        </g>
      )}

      {done && (
        <g aria-hidden key={bloomKey}>
          <g className="h-puff">
            <circle cx="160" cy="116" r="26" />
            <circle cx="136" cy="124" r="18" />
            <circle cx="186" cy="124" r="18" />
          </g>
          {emoji && (
            <g className="h-plate">
              <ellipse className="h-plate-shadow" cx="160" cy="98" rx="42" ry="9" />
              <ellipse className="h-plate-rim" cx="160" cy="94" rx="40" ry="10" />
              <ellipse className="h-plate-face" cx="160" cy="93" rx="30" ry="7" />
              <text className="h-dish" x="160" y="90">
                {emoji}
              </text>
            </g>
          )}
          {(firstDiscovery || chefsTouch) &&
            [
              [104, 70],
              [218, 62],
              [128, 38],
              [196, 40],
            ].map(([x, y], i) => (
              <path
                key={i}
                className="h-spark"
                d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z`}
                style={{ animationDelay: `${0.5 + i * 0.18}s` }}
              />
            ))}
        </g>
      )}

      <rect className="h-floor" x="0" y="286" width="320" height="14" />
    </svg>
  );
}

/** A little plate with the finished dish, for the recipe book. */
export function PlateThumb({ emoji, label }: { emoji: string; label: string }) {
  return (
    <svg viewBox="0 0 80 80" role="img" aria-label={label} className="plate-thumb">
      <circle className="pt-rim" cx="40" cy="40" r="37" />
      <circle className="pt-face" cx="40" cy="40" r="28" />
      <text className="pt-emoji" x="40" y="41">
        {emoji}
      </text>
    </svg>
  );
}
