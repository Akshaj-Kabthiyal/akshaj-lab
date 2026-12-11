import { EFFECT_INFO } from "./effects";
import { EFFECT_COLOR } from "./palette";
import { ingredientLines, recipeFileName, recipeText } from "./measures";
import type { Dish } from "./types";
import { useUnits } from "./useUnits";

const pig = (id: keyof typeof EFFECT_COLOR) => ({ "--pig": EFFECT_COLOR[id] }) as React.CSSProperties;

/** The dish as a recipe card pinned up in the cottage. */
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
  const { units, setUnits } = useUnits();

  function download() {
    const blob = new Blob([recipeText(dish, units)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = recipeFileName(dish);
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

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

      {!dish.isDubious && (
        <section aria-labelledby="ing-h" className="simmer-ings">
          <div className="simmer-ings-head">
            <h3 id="ing-h">Ingredients · serves 2</h3>
            <div className="simmer-units" role="group" aria-label="Measuring units">
              <button type="button" aria-pressed={units === "metric"} onClick={() => setUnits("metric")}>
                grams
              </button>
              <button type="button" aria-pressed={units === "cups"} onClick={() => setUnits("cups")}>
                cups
              </button>
            </div>
          </div>
          <ul>
            {ingredientLines(dish.comboKey, units).map((l) => (
              <li key={l.id}>
                <span>{l.name}</span>
                <b>{l.amount}</b>
              </li>
            ))}
          </ul>
        </section>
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

      <div className="simmer-card-actions">
        <button type="button" className="simmer-again" onClick={onReroll} disabled={!canReroll}>
          {rerollLabel}
        </button>
        <button type="button" className="simmer-again" onClick={download}>
          Download recipe
        </button>
      </div>
    </article>
  );
}
