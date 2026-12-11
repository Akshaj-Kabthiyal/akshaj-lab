import { EFFECT_INFO } from "./effects";
import { EFFECT_PIGMENT } from "./kolamData";
import type { Dish } from "./types";

const pig = (id: keyof typeof EFFECT_PIGMENT) => ({ "--pig": `var(--${EFFECT_PIGMENT[id]})` }) as React.CSSProperties;

/** The dish, printed straight on the floor: no card, no box. */
export function DishCard({
  dish,
  firstDiscovery,
  canReroll,
  rerollLabel,
  onReroll,
}: {
  dish: Dish;
  firstDiscovery: boolean;
  canReroll: boolean;
  rerollLabel: string;
  onReroll: () => void;
}) {
  const { stats } = dish;
  return (
    <article aria-labelledby="dish-h" className="simmer-plate">
      <div className="simmer-plate-head">
        <div>
          <h2 id="dish-h" className="simmer-dish-name">
            {dish.name}
          </h2>
          <p className="simmer-meta">{dish.isDubious ? "Kitchen Disaster" : `${dish.cuisine} · ${dish.method}`}</p>
        </div>
        <div
          className="simmer-seal"
          data-g={stats.grade}
          data-first={firstDiscovery || undefined}
          title={`Health score ${stats.score} out of 100`}
        >
          <span className="sr-only">Health grade </span>
          {stats.grade}
        </div>
      </div>

      {(firstDiscovery || stats.chefsTouch) && (
        <p className="simmer-badges">
          {firstDiscovery && <span>First discovery</span>}
          {stats.chefsTouch && <span>Chef&apos;s Touch</span>}
        </p>
      )}

      <p className="simmer-flavor">{dish.flavor}</p>

      {stats.effects.length > 0 && (
        <ul className="simmer-effects" aria-label="Effects">
          {stats.effects.map((e) => {
            const info = EFFECT_INFO[e.id];
            return (
              <li key={e.id} style={pig(e.id)}>
                <span className="simmer-pips" role="img" aria-label={`strength ${e.potency} of 3`}>
                  {[1, 2, 3].map((n) => (
                    <i key={n} className="simmer-pip" data-on={n <= e.potency || undefined} />
                  ))}
                </span>
                <strong>{info.label}</strong>
                <span className="simmer-effect-blurb">{info.blurb}</span>
              </li>
            );
          })}
        </ul>
      )}

      {dish.steps.length > 0 && (
        <ol className="simmer-steps">
          {dish.steps.map((s, i) => (
            <li key={i}>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      )}

      <button type="button" className="simmer-again" onClick={onReroll} disabled={!canReroll}>
        {rerollLabel}
      </button>
    </article>
  );
}
