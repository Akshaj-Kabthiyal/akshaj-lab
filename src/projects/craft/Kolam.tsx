import { INGREDIENT_BY_ID } from "./ingredients";
import { buildKolam, CATEGORY_PIGMENT, LATTICE_PATH } from "./kolamData";

export type KolamPhase = "idle" | "cooking" | "set";

const SLOT_COUNT = 5;
const PUFFS = Array.from({ length: 14 }, (_, k) => {
  const a = (k * 137.5 * Math.PI) / 180; // golden angle keeps puffs evenly spread
  const dist = 64 + (k % 3) * 14;
  return { k, dx: Math.round(Math.sin(a) * dist), dy: Math.round(-Math.cos(a) * dist) };
});

/**
 * Hidden once per page. Gives powder strokes a grainy, uneven edge. It is
 * dropped while the pot is swirling, because re-filtering every frame is
 * costly and the grain is invisible at that speed anyway.
 */
export function PowderDefs() {
  return (
    <svg width="0" height="0" aria-hidden focusable="false" className="absolute">
      <filter id="simmer-grain" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

export function Kolam({
  ids,
  variant = 1,
  phase = "idle",
  emoji,
  full = true,
  firstDiscovery = false,
  chefsTouch = false,
  bloomKey,
  label,
}: {
  /** Foods in the pot, in the order they were added (slot dots follow this order). */
  ids: readonly string[];
  variant?: number;
  phase?: KolamPhase;
  /** Placeholder dish art shown in the middle once the dish is set. */
  emoji?: string;
  /** false renders a small thumbnail: no rim, slots or lattice. */
  full?: boolean;
  firstDiscovery?: boolean;
  chefsTouch?: boolean;
  /** Changing this replays the set bloom. */
  bloomKey?: string;
  label: string;
}) {
  const layers = buildKolam(ids, variant);
  const cooking = phase === "cooking";

  return (
    <svg
      viewBox="-108 -108 216 216"
      role="img"
      aria-label={label}
      className={`kolam${cooking ? " is-cooking" : ""}${phase === "set" ? " is-set" : ""}`}
      data-first={firstDiscovery || undefined}
    >
      {full && (
        <>
          <circle className="kl-surface" r="88" />
          <path className="kl-lattice" d={LATTICE_PATH} />
          <circle className="kl-rim" r="91" />
          <circle className="kl-rim2" r="95" />
          {Array.from({ length: SLOT_COUNT }, (_, i) => {
            const id = ids[i];
            const ing = id ? INGREDIENT_BY_ID.get(id) : undefined;
            const a = (i * 360) / SLOT_COUNT;
            return (
              <circle
                key={i}
                className="kl-slot"
                cx={Math.round(Math.sin((a * Math.PI) / 180) * 101 * 100) / 100}
                cy={Math.round(-Math.cos((a * Math.PI) / 180) * 101 * 100) / 100}
                r="3.4"
                style={ing ? ({ "--pig": `var(--${CATEGORY_PIGMENT[ing.category]})` } as React.CSSProperties) : undefined}
                data-pig={ing ? "" : undefined}
              />
            );
          })}
          {ids.length === 0 && <circle className="kl-empty" r="62" />}
        </>
      )}

      <g filter={cooking ? undefined : "url(#simmer-grain)"}>
        {layers.map((l, i) => (
          <g
            key={l.id}
            className="kl"
            style={{ "--pig": `var(--${l.pigment})`, "--rot": `${l.rotation}deg`, "--i": i } as React.CSSProperties}
          >
            <path className="kl-wave" d={l.wave} pathLength={1} />
            <path className="kl-motif" d={l.motif} data-filled={l.filled || undefined} />
          </g>
        ))}
        {full && layers.length > 0 && <circle className="kl-bindu" r="2.4" />}
      </g>

      {full && cooking && (
        <g aria-hidden>
          {PUFFS.map((p) => (
            <circle
              key={p.k}
              className="kl-puff"
              r="1.7"
              style={{ "--k": p.k, "--dx": `${p.dx}px`, "--dy": `${p.dy}px` } as React.CSSProperties}
            />
          ))}
        </g>
      )}

      {full && phase === "set" && (
        <g aria-hidden key={bloomKey}>
          <circle className="kl-bloom" r="88" />
          {chefsTouch && <circle className="kl-bloom kl-bloom-chef" r="88" />}
          {emoji && (
            <>
              <circle className="kl-plate" r="17" />
              <text className="kl-emoji" y="1">
                {emoji}
              </text>
            </>
          )}
        </g>
      )}
    </svg>
  );
}
