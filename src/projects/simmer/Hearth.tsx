import { useEffect } from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react";
import { FoodArt } from "./art/FoodArt";
import { spring } from "./motion";
import { hash, type PotItem } from "./comboKey";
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

/** Flame tongues, drawn at the fire's base (160, 278). Layers reuse them at smaller scales. */
const FLAMES = [
  "M160 278 C112 268 120 222 148 190 C148 214 168 220 164 194 C198 218 208 266 160 278 Z",
  "M118 278 C94 268 102 238 120 218 C120 236 138 238 134 222 C156 238 150 268 118 278 Z",
  "M202 278 C226 268 218 238 200 218 C200 236 182 238 186 222 C164 238 170 268 202 278 Z",
];
const FLAME_LAYERS = [
  { cls: "h-flame-back", s: 1 },
  { cls: "h-flame-mid", s: 0.76 },
  { cls: "h-flame-core", s: 0.5 },
];

/** Hanging herb bundles: [x, tint, kind]. They sway very slightly. */
const HERBS: { x: number; leaf: string; kind: "herb" | "chili" }[] = [
  { x: 24, leaf: "#7d9c52", kind: "herb" },
  { x: 50, leaf: "#9bb36a", kind: "herb" },
  { x: 414, leaf: "#d4532f", kind: "chili" },
  { x: 440, leaf: "#86a95c", kind: "herb" },
];
const FAN = [-26, -13, 0, 13, 26];
const STARS = [
  [30, 90, 1.2],
  [62, 84, 0.9],
  [74, 110, 1.1],
  [40, 124, 0.8],
];

/** Droplets thrown up by a landing: [dx, peak height, extra fall]. Fixed, so renders stay pure. */
const DROPS: [number, number, number][] = [
  [-34, 30, 6],
  [-20, 44, 4],
  [-8, 52, 2],
  [10, 48, 3],
  [24, 40, 5],
  [38, 26, 7],
];

const CONFETTI_COLORS = ["#f3da8e", "#d4532f", "#86a95c", "#c98fa2", "#e3b33f"];
/** Confetti flies out on a golden-angle fan so it looks scattered but is the same every time. */
const CONFETTI = Array.from({ length: 18 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180;
  return {
    dx: Math.cos(a) * (50 + (i % 5) * 16),
    up: 70 + (i % 4) * 22,
    fall: 40 + (i % 3) * 20,
    spin: (i % 2 ? 1 : -1) * (240 + i * 20),
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    delay: (i % 6) * 0.03,
  };
});

/** How much bigger a food is drawn for 1, 2 and 3 portions. */
const PORTION_SCALE = [1, 1.7, 2.4];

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
  items,
  phase = "idle",
  emoji,
  firstDiscovery = false,
  chefsTouch = false,
  confetti = false,
  bloomKey,
  splashKey = 0,
  tipKey = 0,
  spilling = false,
  label,
}: {
  /** Foods in the pot with their portions. A bigger portion is drawn as one bigger food. */
  items: readonly PotItem[];
  phase?: HearthPhase;
  /** The finished dish, shown on a plate lifting out of the pot. */
  emoji?: string;
  firstDiscovery?: boolean;
  chefsTouch?: boolean;
  /** A great dish (A grade or Chef's Touch): confetti with the reveal. */
  confetti?: boolean;
  /** Changing this replays the plate-lift. */
  bloomKey?: string;
  /** Changes each time a food lands in the pot: the pot squashes and the broth ripples. */
  splashKey?: number;
  /** Changes each time the pot is emptied: it tips over, pours out, and swings back. */
  tipKey?: number;
  /** The pot is being emptied: foods tumble out over the lip instead of fading in place. */
  spilling?: boolean;
  label: string;
}) {
  const foods = items
    .map((p) => ({ ing: INGREDIENT_BY_ID.get(p.id), qty: p.qty }))
    .filter((f): f is { ing: Ingredient; qty: number } => !!f.ing);
  // Each portion adds its colour to the broth, so a big portion tints it more.
  const broth = blend(foods.flatMap((f) => Array.from({ length: f.qty }, () => CATEGORY_COLOR[f.ing.category])));
  const cooking = phase === "cooking";
  const done = phase === "done";
  const still = useReducedMotion();

  // A landing squashes the pot a little, anchored at its base.
  const squash = useAnimationControls();
  useEffect(() => {
    if (splashKey > 0) void squash.start({ scaleY: [1, 0.93, 1.02, 1], scaleX: [1, 1.03, 0.995, 1], transition: { duration: 0.42, ease: "easeOut" } });
  }, [splashKey, squash]);

  // Emptying: the pot tips toward the right, pivoting on its lower right edge, then swings back upright.
  const tip = useAnimationControls();
  useEffect(() => {
    if (tipKey > 0 && !still)
      void tip.start({
        rotate: [0, 78, 78, -4, 0],
        y: [0, -6, -6, 0, 0],
        transition: { duration: 1.1, times: [0, 0.34, 0.6, 0.86, 1], ease: "easeInOut" },
      });
  }, [tipKey, still, tip]);

  return (
    <svg
      viewBox="0 0 460 350"
      role="img"
      aria-label={label}
      className={`hearth${cooking ? " is-cooking" : ""}${done ? " is-done" : ""}`}
    >
      <defs>
        <radialGradient id="hearth-glow" cx="50%" cy="100%" r="70%">
          <stop offset="0" stopColor="#ff9a3c" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="room-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ff9a3c" stopOpacity="0.34" />
          <stop offset="0.6" stopColor="#ff9a3c" stopOpacity="0.1" />
          <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hearth-iron" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a221d" />
          <stop offset="0.35" stopColor="#4a3e36" />
          <stop offset="1" stopColor="#241d19" />
        </linearGradient>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#25305e" />
          <stop offset="0.65" stopColor="#7a5b86" />
          <stop offset="1" stopColor="#e39a62" />
        </linearGradient>
      </defs>

      {/* worn plank floor, with the hearthstone slab in front of the fire */}
      <g className="r-floor">
        <rect x="0" y="306" width="460" height="44" />
        {[0, 70, 140, 210, 280, 350, 420, 490].map((x) => (
          <path key={x} d={`M${x} 306 L${230 + (x - 230) * 1.35} 350`} />
        ))}
        <path d="M0 330 H460" />
      </g>
      <path className="r-slab" d="M100 306 H400 L428 336 H72 Z" />
      <ellipse className="r-reflect" cx="250" cy="318" rx="130" ry="11" />

      {/* firelight spilling across the wall and out onto the room */}
      <ellipse className="r-roomglow" cx="250" cy="250" rx="230" ry="190" fill="url(#room-glow)" />

      {/* dusk window */}
      <g className="r-window">
        <path className="r-frame" d="M10 178 V98 Q10 62 53 62 Q96 62 96 98 V178 Z" />
        <path className="r-glass" d="M18 172 V98 Q18 70 53 70 Q88 70 88 98 V172 Z" fill="url(#dusk)" />
        {STARS.map(([x, y, r], i) => (
          <circle key={i} className="r-star" cx={x} cy={y} r={r} style={{ animationDelay: `${i * -0.7}s` }} />
        ))}
        <path className="r-hill" d="M18 160 Q40 146 56 156 Q74 146 88 152 V172 H18 Z" />
        <path className="r-mullion" d="M53 70 V172 M18 124 H88" />
        <rect className="r-sill" x="4" y="176" width="98" height="9" rx="2" />
      </g>

      {/* ceiling beam and hanging herbs */}
      <rect className="r-beam" x="0" y="0" width="460" height="20" />
      <path className="r-beam-grain" d="M0 7 H460 M0 14 H460" />
      {HERBS.map((h, i) => (
        <g key={h.x} className="r-herb" style={{ animationDelay: `${i * -1.3}s` }}>
          <path className="r-string" d={`M${h.x} 20 V34`} />
          {FAN.map((deg, k) =>
            h.kind === "chili" ? (
              <ellipse
                key={k}
                cx={h.x}
                cy="48"
                rx="3.4"
                ry="13"
                fill={k % 2 ? "#e0623a" : h.leaf}
                transform={`rotate(${deg} ${h.x} 34)`}
              />
            ) : (
              <ellipse
                key={k}
                cx={h.x}
                cy="52"
                rx="4.6"
                ry="17"
                fill={h.leaf}
                opacity={0.78 + (k % 3) * 0.1}
                transform={`rotate(${deg} ${h.x} 34)`}
              />
            ),
          )}
          <rect className="r-tie" x={h.x - 4} y="32" width="8" height="4" rx="1" />
        </g>
      ))}

      <g transform="translate(90 10)">
        {/* stonework: a dashed fat stroke reads as stacked stones */}
        <path className="h-wall" d="M20 296 V112 Q20 18 160 18 Q300 18 300 112 V296 Z" />
        <path className="h-stones" d="M36 296 V114 Q36 34 160 34 Q284 34 284 114 V296" />
        <path className="h-inside" d="M52 296 V118 Q52 52 160 52 Q268 52 268 118 V296 Z" />
        <rect className="h-glow" x="52" y="120" width="216" height="176" fill="url(#hearth-glow)" />

        {/* fire: three layers, back to front, plus rising embers */}
        <g className="h-fire">
          <rect className="h-log" x="100" y="266" width="120" height="15" rx="7.5" transform="rotate(-7 160 274)" />
          <rect className="h-log" x="100" y="266" width="120" height="15" rx="7.5" transform="rotate(7 160 274)" />
          {FLAME_LAYERS.map((l) => (
            <g key={l.cls} transform={`translate(160 278) scale(${l.s}) translate(-160 -278)`}>
              {FLAMES.map((d, i) => (
                <path key={i} className={`h-flame ${l.cls}`} d={d} style={{ animationDelay: `${i * -0.35}s` }} />
              ))}
            </g>
          ))}
          {[142, 156, 168, 180, 150].map((x, i) => (
            <circle key={i} className="h-ember" cx={x} cy="236" r="1.8" style={{ animationDelay: `${i * -0.55}s` }} />
          ))}
        </g>

        {/* crane + chain */}
        <path className="h-chain" d="M160 52 V122" />
        <circle className="h-hook" cx="160" cy="124" r="4" />

        {/* pot */}
        <motion.g animate={tip} style={{ transformBox: "fill-box", transformOrigin: "100% 100%" }}>
        <motion.g animate={squash} style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
        <g className="h-pot">
          <circle className="h-ear" cx="92" cy="146" r="6" />
          <circle className="h-ear" cx="228" cy="146" r="6" />
          <path className="h-body" d="M92 138 Q92 238 160 238 Q228 238 228 138 Z" fill="url(#hearth-iron)" />
          <ellipse className="h-rim-back" cx="160" cy="138" rx="68" ry="14" />
          <ellipse className="h-broth" cx="160" cy="138" rx="62" ry="11" style={{ fill: broth }} />
          <ellipse className="h-sheen" cx="160" cy="138" rx="62" ry="11" />

          <AnimatePresence>
            {!done &&
              foods.map(({ ing, qty }, i) => {
                const sp = spot(ing.id);
                // Drawn at one size and scaled by portion, so adding a portion grows the food smoothly.
                const size = 28;
                const grow = PORTION_SCALE[Math.min(qty, PORTION_SCALE.length) - 1] ?? 1;
                return (
                  <motion.g
                    key={ing.id}
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                    initial={{ opacity: 0, y: -44, scale: 0.5 * grow }}
                    animate={
                      cooking
                        ? { opacity: 1, y: [0, -3, 0, 3, 0], x: [0, 7, 0, -7, 0], rotate: [0, 12, 0, -12, 0], scale: 0.9 * grow }
                        : { opacity: 1, y: 0, x: 0, rotate: 0, scale: grow }
                    }
                    // Foods are inside the tipped pot, so "down" in the world is toward the pot's right
                    // (x) and a little down (y) in its own frame: they slide out over the lip and drop.
                    exit={
                      spilling && !still
                        ? {
                            x: 120 + i * 22,
                            y: 30 + i * 8,
                            rotate: i % 2 ? 140 : -140,
                            opacity: [1, 1, 0],
                            transition: { duration: 0.55, ease: "easeIn", delay: i * 0.05 },
                          }
                        : { opacity: 0, y: 14, scale: 0.7, transition: { duration: 0.28 } }
                    }
                    transition={
                      cooking
                        ? { duration: 0.9, repeat: Infinity, ease: "easeInOut", delay: i * 0.12, scale: { duration: 0.4 } }
                        : { ...spring.bouncy, delay: 0.26 }
                    }
                  >
                    <g className="h-food" style={{ animationDelay: `${sp.delay}s` }}>
                      <FoodArt id={ing.id} size={size} x={sp.x - size / 2} y={sp.y - size * 0.8} />
                    </g>
                  </motion.g>
                );
              })}
          </AnimatePresence>

          {splashKey > 0 && (
            <motion.ellipse
              key={splashKey}
              className="h-ripple"
              cx="160"
              cy="138"
              rx="56"
              ry="9"
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              initial={{ scale: 0.35, opacity: 0.8 }}
              animate={{ scale: 1.15, opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          )}

          {cooking &&
            BUBBLES.map((b, i) => (
              <circle key={i} className="h-bubble" cx={b.x} cy="136" r="3" style={{ animationDelay: `${b.d}s` }} />
            ))}

          {/* front lip hides the bottom of the floating foods so they sit inside the pot */}
          <path className="h-lip" d="M92 138 Q92 152 160 152 Q228 152 228 138" />
          <path className="h-highlight" d="M106 160 Q108 212 140 228" />
        </g>
        </motion.g>
        </motion.g>

        {/* Broth pouring over the lip. At full tilt (78deg about the pot's lower right corner, lifted 6) the
            lower lip of the rim sits near (330, 205), so the stream starts there once the pot is tipped. */}
        {tipKey > 0 && !still && (
          <g key={`pour-${tipKey}`} aria-hidden>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
              <motion.circle
                key={i}
                cx="330"
                cy="206"
                r={2.4 + (i % 3) * 0.7}
                fill={broth}
                stroke="#fff"
                strokeOpacity="0.3"
                strokeWidth="0.8"
                initial={{ x: 0, y: 0, opacity: 0 }}
                animate={{ x: [0, 6 + (i % 4) * 2, 10 + (i % 4) * 3], y: [0, 14, 84 - (i % 3) * 4], opacity: [0, 1, 0] }}
                transition={{ duration: 0.5, times: [0, 0.25, 1], ease: ["easeOut", "easeIn"], delay: 0.34 + i * 0.045 }}
              />
            ))}
          </g>
        )}

        {/* droplets thrown up by a landing, in the broth's colour but lighter */}
        {splashKey > 0 && !still && (
          <g key={splashKey} aria-hidden>
            {DROPS.map(([dx, peak, fall], i) => (
              <motion.circle
                key={i}
                cx="160"
                cy="136"
                r={2.2 + (i % 3) * 0.5}
                fill={broth}
                stroke="#fff"
                strokeOpacity="0.35"
                strokeWidth="0.8"
                initial={{ x: 0, y: 0, opacity: 1 }}
                animate={{ x: [0, dx * 0.6, dx], y: [0, -peak, fall], opacity: [1, 1, 0] }}
                transition={{ duration: 0.55, times: [0, 0.45, 1], ease: ["easeOut", "easeIn"], delay: i * 0.015 }}
              />
            ))}
          </g>
        )}

        {/* tongues licking up the sides of the pot */}
        <path className="h-flame h-flame-front" d="M116 252 C104 244 108 230 118 222 C118 234 128 236 126 226 C136 236 132 248 116 252 Z" />
        <path className="h-flame h-flame-front" style={{ animationDelay: "-0.5s" }} d="M204 252 C216 244 212 230 202 222 C202 234 192 236 194 226 C184 236 188 248 204 252 Z" />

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
              <motion.g
                className="h-plate"
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                initial={{ opacity: 0, y: 60, scale: 0.5 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ ...spring.soft, delay: 0.15 }}
              >
                <ellipse className="h-plate-shadow" cx="160" cy="98" rx="42" ry="9" />
                <ellipse className="h-plate-rim" cx="160" cy="94" rx="40" ry="10" />
                <ellipse className="h-plate-face" cx="160" cy="93" rx="30" ry="7" />
                <motion.text
                  className="h-dish"
                  x="160"
                  y="90"
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  transition={{ duration: 0.45, delay: 0.5, times: [0, 0.6, 1], ease: "easeOut" }}
                >
                  {emoji}
                </motion.text>
              </motion.g>
            )}
            {confetti &&
              !still &&
              CONFETTI.map((c, i) => (
                <motion.rect
                  key={i}
                  x="157"
                  y="88"
                  width="5"
                  height="8"
                  rx="1"
                  fill={c.color}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
                  animate={{ x: [0, c.dx * 0.7, c.dx], y: [0, -c.up, c.fall], rotate: [0, c.spin * 0.5, c.spin], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.5, times: [0, 0.4, 1], ease: ["easeOut", "easeIn"], delay: 0.55 + c.delay }}
                />
              ))}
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
      </g>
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
