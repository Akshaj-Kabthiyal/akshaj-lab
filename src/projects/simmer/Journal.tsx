"use client";

import { useState } from "react";
import { PlateThumb } from "./Hearth";
import { parseKey } from "./comboKey";
import { INGREDIENT_BY_ID } from "./ingredients";
import type { Dish } from "./types";

/** Starter pots for an empty book. Loading one costs nothing; cooking it is up to the player. */
const TRY_THESE: { label: string; ids: string[] }[] = [
  { label: "Tomato, onion, garlic", ids: ["tomato", "onion", "garlic"] },
  { label: "Rice, lentils, carrot", ids: ["rice", "lentils", "carrot"] },
  { label: "Paneer, spinach, chili", ids: ["paneer", "spinach", "chili"] },
  { label: "Banana, chocolate, milk", ids: ["banana", "chocolate", "milk"] },
];

/**
 * The recipe book: every dish you cook is written down here. It is also the
 * plain list fallback: names, grades and ingredients as text.
 */
export function Journal({
  journal,
  onOpen,
  onRemove,
  onRestore,
  onTry,
  openId,
}: {
  journal: Dish[];
  onOpen: (dish: Dish) => void;
  onRemove: (dish: Dish) => void;
  /** Puts a just-removed dish back in the book. */
  onRestore: (dish: Dish) => void;
  /** Loads a suggested combo into the pot. */
  onTry: (ids: string[]) => void;
  /** The recipe whose card is open right now. */
  openId?: string;
}) {
  const [removed, setRemoved] = useState<Dish | null>(null);

  return (
    <section aria-labelledby="journal-h" className="simmer-journal">
      <h2 id="journal-h">Recipe book ({journal.length})</h2>
      <p className="simmer-journal-where">Saved on this device only.</p>
      <p role="status" className="simmer-journal-undo">
        {removed && (
          <>
            Removed {removed.name}.{" "}
            <button
              type="button"
              onClick={() => {
                onRestore(removed);
                setRemoved(null);
              }}
            >
              Undo
            </button>
          </>
        )}
      </p>
      {journal.length === 0 ? (
        <div className="simmer-journal-empty">
          <span aria-hidden />
          <div>
            <p>No recipes yet. Every dish you cook gets written down here.</p>
            <p className="simmer-try-label">Not sure where to start? Load a pot:</p>
            <ul className="simmer-try">
              {TRY_THESE.map((t) => (
                <li key={t.label}>
                  <button type="button" onClick={() => onTry(t.ids)}>
                    {t.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <ul>
          {journal.map((d) => {
            const names = parseKey(d.comboKey)
              .map((p) => `${INGREDIENT_BY_ID.get(p.id)?.name ?? p.id}${p.qty > 1 ? ` ×${p.qty}` : ""}`)
              .join(", ");
            return (
              <li key={d.id}>
                <button
                  type="button"
                  className="simmer-journal-open"
                  aria-pressed={openId === d.id}
                  aria-label={`Open recipe: ${d.name}`}
                  onClick={() => onOpen(d)}
                >
                  <div className="simmer-thumb">
                    <PlateThumb emoji={d.emoji} label="" />
                  </div>
                  <div>
                    <p className="simmer-journal-name">{d.name}</p>
                    <p className="simmer-journal-meta">
                      Grade {d.stats.grade} · {names}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  className="simmer-journal-remove"
                  aria-label={`Remove ${d.name} from the recipe book`}
                  onClick={() => {
                    setRemoved(d);
                    onRemove(d);
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
