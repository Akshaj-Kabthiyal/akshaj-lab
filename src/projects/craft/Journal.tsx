import { PlateThumb } from "./Hearth";
import { parseKey } from "./comboKey";
import { INGREDIENT_BY_ID } from "./ingredients";
import type { Dish } from "./types";

/**
 * The recipe book: every dish you cook is written down here. It is also the
 * plain list fallback: names, grades and ingredients as text.
 */
export function Journal({ journal }: { journal: Dish[] }) {
  return (
    <section aria-labelledby="journal-h" className="simmer-journal">
      <h2 id="journal-h">Recipe book ({journal.length})</h2>
      {journal.length === 0 ? (
        <div className="simmer-journal-empty">
          <span aria-hidden />
          <p>No recipes yet. Every dish you cook gets written down here.</p>
        </div>
      ) : (
        <ul>
          {journal.map((d) => {
            const names = parseKey(d.comboKey)
              .map((p) => `${INGREDIENT_BY_ID.get(p.id)?.name ?? p.id}${p.qty > 1 ? ` ×${p.qty}` : ""}`)
              .join(", ");
            return (
              <li key={d.id}>
                <div className="simmer-thumb">
                  <PlateThumb emoji={d.emoji} label={`Plate of ${d.name}`} />
                </div>
                <div>
                  <p className="simmer-journal-name">{d.name}</p>
                  <p className="simmer-journal-meta">
                    Grade {d.stats.grade} · {names}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
