"use client";

import { useState } from "react";
import { motion, type Variants } from "motion/react";
import { spring } from "./motion";
import { EFFECT_INFO } from "./effects";
import { EFFECT_COLOR } from "./palette";
import { ingredientLines, recipeFileName, recipeText } from "./measures";
import { dishSlug } from "./share";
import { renderShareCard } from "./shareCard";
import type { Dish } from "./types";
import { useUnits } from "./useUnits";

/** The card settles in, then its sections follow one after another. */
const card: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { ...spring.soft, delayChildren: 0.2, staggerChildren: 0.06 } },
};
const part: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: spring.snappy },
};

const pig = (id: keyof typeof EFFECT_COLOR) => ({ "--pig": EFFECT_COLOR[id] }) as React.CSSProperties;

/** The dish as a recipe card pinned up in the cottage. */
export function DishCard({
  dish,
  firstDiscovery,
  canReroll = false,
  rerollLabel = "",
  onReroll,
  shared = false,
}: {
  dish: Dish;
  firstDiscovery: boolean;
  canReroll?: boolean;
  rerollLabel?: string;
  onReroll?: () => void;
  /** A card opened from a share link: no reroll. */
  shared?: boolean;
}) {
  const { stats } = dish;
  const { units, setUnits } = useUnits();
  const [shareNote, setShareNote] = useState("");

  function save(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /** Phones get the share sheet with the picture; desktops get the picture saved and the link copied. */
  async function share() {
    const link = `${location.origin}/craft/d/${dishSlug(dish.comboKey, dish.variant)}`;
    const text = `I cooked ${dish.name} in Simmer. Cook your own:`;
    setShareNote("");
    try {
      const png = await renderShareCard(dish, units, firstDiscovery);
      const file = new File([png], `${recipeFileName(dish).replace(/\.txt$/, "")}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text, url: link });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text, url: link });
        return;
      }
      save(png, file.name);
      await navigator.clipboard?.writeText(link).catch(() => {});
      setShareNote("Picture saved. Link copied.");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setShareNote("Couldn't share that. Try again.");
    }
  }

  function download() {
    save(new Blob([recipeText(dish, units)], { type: "text/plain;charset=utf-8" }), recipeFileName(dish));
  }

  return (
    <motion.article aria-labelledby="dish-h" className="simmer-plate" variants={card} initial="hidden" animate="show">
      <motion.div className="simmer-plate-head" variants={part}>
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
      </motion.div>

      {(firstDiscovery || stats.chefsTouch) && (
        <motion.p className="simmer-badges" variants={part}>
          {firstDiscovery && <span>First discovery</span>}
          {stats.chefsTouch && <span>Chef&apos;s Touch</span>}
        </motion.p>
      )}

      <motion.p className="simmer-flavor" variants={part}>
        {dish.flavor}
      </motion.p>

      {stats.effects.length > 0 && (
        <motion.ul className="simmer-effects" aria-label="Effects" variants={part}>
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
        </motion.ul>
      )}

      {!dish.isDubious && (
        <motion.section aria-labelledby="ing-h" className="simmer-ings" variants={part}>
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
        </motion.section>
      )}

      {dish.steps.length > 0 && (
        <motion.ol className="simmer-steps" variants={part}>
          {dish.steps.map((s, i) => (
            <li key={i}>
              <span>{s}</span>
            </li>
          ))}
        </motion.ol>
      )}

      <motion.div className="simmer-card-actions" variants={part}>
        <button type="button" className="simmer-again simmer-share" onClick={share}>
          Share this dish
        </button>
        {!shared && onReroll && (
          <button type="button" className="simmer-again" onClick={onReroll} disabled={!canReroll}>
            {rerollLabel}
          </button>
        )}
        <button type="button" className="simmer-again" onClick={download}>
          Download recipe
        </button>
        <p className="simmer-share-note" role="status">
          {shareNote}
        </p>
      </motion.div>
    </motion.article>
  );
}
