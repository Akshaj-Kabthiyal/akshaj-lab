import { INGREDIENT_BY_ID } from "./ingredients";
import { Kolam } from "./Kolam";
import type { Dish } from "./types";

/**
 * Every dish you cook stays on the floor as its own kolam. It is also the
 * plain list fallback: names, grades and ingredients as text.
 */
export function Journal({ journal }: { journal: Dish[] }) {
  return (
    <section aria-labelledby="journal-h" className="simmer-journal">
      <h2 id="journal-h">Your floor ({journal.length})</h2>
      {journal.length === 0 ? (
        <div className="simmer-journal-empty">
          <span aria-hidden />
          <p>Nothing drawn yet. Every dish you cook leaves its kolam here.</p>
        </div>
      ) : (
        <ul>
          {journal.map((d) => {
            const ids = d.comboKey.split("+");
            const names = ids.map((id) => INGREDIENT_BY_ID.get(id)?.name ?? id).join(", ");
            return (
              <li key={d.id}>
                <div className="simmer-thumb">
                  <Kolam ids={ids} variant={d.variant} full={false} label={`Kolam for ${d.name}`} />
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
