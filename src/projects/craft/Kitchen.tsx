"use client";

import { useEffect, useRef, useState } from "react";
import { DishCard } from "./DishCard";
import type { PotItem } from "./comboKey";
import { INGREDIENTS, INGREDIENT_BY_ID, MAX_POT, MAX_QTY, MAX_VARIANTS } from "./ingredients";
import { Journal } from "./Journal";
import { Hearth, type HearthPhase } from "./Hearth";
import { CATEGORY_COLOR } from "./palette";
import { usePlayer } from "./usePlayer";
import type { CookResponse, Dish } from "./types";

/** A cook never feels instant: the swirl always gets this long, even on a cache hit. */
const MIN_COOK_MS = 1900;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pigment = (category: keyof typeof CATEGORY_COLOR) => ({ "--pig": CATEGORY_COLOR[category] }) as React.CSSProperties;

type Drag = { id: string; x: number; y: number };

export function Kitchen({
  title,
  intro,
  credit,
}: {
  title: React.ReactNode;
  intro: React.ReactNode;
  credit: React.ReactNode;
}) {
  const { playerId, journal, remember } = usePlayer();
  const [pot, setPot] = useState<PotItem[]>([]);
  const [dish, setDish] = useState<Dish | null>(null);
  const [first, setFirst] = useState(false);
  const [variant, setVariant] = useState(1);
  const [phase, setPhase] = useState<HearthPhase>("idle");
  const [note, setNote] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [over, setOver] = useState(false);

  const potRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ id: string; sx: number; sy: number; active: boolean } | null>(null);
  const suppressClick = useRef(false);

  const cooking = phase === "cooking";

  /** The pot sits at roughly 40–69% across and 42–71% down the hearth scene; the drop zone is a little looser. */
  function isOverPot(x: number, y: number) {
    const r = potRef.current?.getBoundingClientRect();
    if (!r) return false;
    const nx = (x - r.left) / r.width;
    const ny = (y - r.top) / r.height;
    return nx > 0.33 && nx < 0.76 && ny > 0.3 && ny < 0.82;
  }

  /** The pinch flies from its mound into the pot (skipped when motion is reduced). */
  function flyToPot(from: HTMLElement, emoji: string) {
    const pot = potRef.current?.getBoundingClientRect();
    if (!pot || prefersReducedMotion()) return;
    const a = from.getBoundingClientRect();
    const sx = a.left + a.width / 2;
    const sy = a.top + a.height / 2;
    const el = document.createElement("div");
    el.className = "simmer-flyer";
    el.textContent = emoji;
    el.style.left = `${sx}px`;
    el.style.top = `${sy}px`;
    document.body.appendChild(el);
    const dx = pot.left + pot.width * 0.54 - sx;
    const dy = pot.top + pot.height * 0.55 - sy;
    const anim = el.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.45)`, opacity: 0.25 },
      ],
      { duration: 460, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
    anim.onfinish = () => el.remove();
  }

  function resetResult() {
    setNote(null);
    setDish(null);
    setPhase("idle");
  }

  /**
   * Tap, click, Enter or drop: put one more of the food in. Adding a food that
   * is already in the pot makes the portion bigger (up to MAX_QTY) instead of
   * taking another slot, so 3 garlic become one big garlic.
   */
  function add(id: string, from?: HTMLElement) {
    if (cooking) return;
    const have = pot.find((p) => p.id === id);
    if (have && have.qty >= MAX_QTY) {
      resetResult();
      setNote("That's as much of one food as the pot can take.");
      return;
    }
    if (!have && pot.length >= MAX_POT) {
      resetResult();
      setNote("The pot is full. Tap a food in the pot to take some out, or empty the pot.");
      return;
    }
    resetResult();
    setPot(have ? pot.map((p) => (p.id === id ? { ...p, qty: p.qty + 1 } : p)) : [...pot, { id, qty: 1 }]);
    if (from) flyToPot(from, INGREDIENT_BY_ID.get(id)?.emoji ?? "");
  }

  /** Take one portion back out; the food leaves the pot when its last portion goes. */
  function lessen(id: string) {
    if (cooking) return;
    resetResult();
    setPot(pot.flatMap((p) => (p.id !== id ? [p] : p.qty > 1 ? [{ ...p, qty: p.qty - 1 }] : [])));
  }

  function sweep() {
    if (cooking) return;
    setPot([]);
    setDish(null);
    setPhase("idle");
    setNote(null);
  }

  // Mouse and pen drag. Touch is tap-only so the page keeps scrolling under a thumb.
  function onPointerDown(e: React.PointerEvent<HTMLButtonElement>, id: string) {
    if (e.pointerType === "touch" || e.button !== 0 || cooking) return;
    press.current = { id, sx: e.clientX, sy: e.clientY, active: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    const p = press.current;
    if (!p) return;
    if (!p.active) {
      if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 6) return;
      p.active = true;
    }
    setDrag({ id: p.id, x: e.clientX, y: e.clientY });
    setOver(isOverPot(e.clientX, e.clientY));
  }

  function onPointerUp(e: React.PointerEvent<HTMLButtonElement>) {
    const p = press.current;
    press.current = null;
    if (!p?.active) return;
    suppressClick.current = true; // the click that follows a drag must not add again
    setDrag(null);
    setOver(false);
    if (isOverPot(e.clientX, e.clientY)) add(p.id);
  }

  function onPointerCancel() {
    press.current = null;
    setDrag(null);
    setOver(false);
  }

  function onClick(e: React.MouseEvent<HTMLButtonElement>, id: string) {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    add(id, e.currentTarget);
  }

  async function cook(nextVariant: number) {
    if (cooking) return;
    if (pot.length === 0) {
      setNote("The pot's empty. Tap something on the shelves.");
      return;
    }
    setNote(null);
    setDish(null);
    setPhase("cooking");
    const started = Date.now();
    try {
      const res = await fetch("/api/craft/cook", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ingredients: pot.map((p) => (p.qty > 1 ? `${p.id}:${p.qty}` : p.id)), variant: nextVariant, playerId }),
      });
      const data = (await res.json()) as CookResponse;
      const left = MIN_COOK_MS - (Date.now() - started);
      if (left > 0 && !prefersReducedMotion()) await wait(left);
      if (!data.ok) {
        setPhase("idle");
        setNote(data.message);
        return;
      }
      setDish(data.dish);
      setFirst(data.firstDiscovery);
      setVariant(nextVariant);
      remember(data.dish);
      setPhase("done");
      // On a phone the plate lands below the pantry: bring it into view.
      setTimeout(() => {
        const el = plateRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.6 || r.bottom > window.innerHeight) {
          el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
        }
      }, 120);
    } catch {
      setPhase("idle");
      setNote("The kitchen didn't answer. Try again in a moment.");
    }
  }

  // Escape empties the pot: a keyboard-friendly reset.
  const sweepRef = useRef(sweep);
  useEffect(() => {
    sweepRef.current = sweep;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") sweepRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const cookLabel = cooking
    ? "Simmering…"
    : pot.length === 0
      ? "Fill the pot to cook"
      : `Cook ${pot.length} ${pot.length === 1 ? "food" : "foods"}`;
  const portions = pot.reduce((n, p) => n + p.qty, 0);

  return (
    <div className="simmer-grid">
      <div className="simmer-title">{title}</div>
      <div className="simmer-intro">{intro}</div>

      <div className="simmer-potcol">
        <div ref={potRef} className="simmer-pot" data-over={over || undefined}>
          <Hearth
            items={pot}
            phase={phase}
            emoji={dish?.emoji}
            firstDiscovery={phase === "done" && first}
            chefsTouch={phase === "done" && !!dish?.stats.chefsTouch}
            bloomKey={dish?.id}
            label={
              pot.length
                ? `Cooking pot with ${pot.length} of ${MAX_POT} foods, ${portions} portions in all`
                : "Empty cooking pot over the fire"
            }
          />
        </div>

        {pot.length === 0 && <p className="simmer-pot-hint">Your pot is empty. Tap or drag food in.</p>}
        <ul className="simmer-incpot" aria-label="In the pot" hidden={pot.length === 0}>
          {pot.map(({ id, qty }) => {
            const ing = INGREDIENT_BY_ID.get(id)!;
            return (
              <li key={id}>
                <button
                  type="button"
                  disabled={cooking}
                  onClick={() => lessen(id)}
                  aria-label={
                    qty > 1
                      ? `${ing.name}, ${qty} portions. Take one out of the pot`
                      : `${ing.name}. Take it out of the pot`
                  }
                  style={pigment(ing.category)}
                >
                  <span className="simmer-dot" aria-hidden />
                  {ing.name}
                  {qty > 1 && <b aria-hidden>×{qty}</b>}
                  <span aria-hidden>−</span>
                </button>
              </li>
            );
          })}
        </ul>

        <p role="status" className="simmer-note">
          {note}
        </p>

        <div className="simmer-cookbar">
          <button type="button" className="simmer-cook" onClick={() => cook(1)} disabled={cooking}>
            {cookLabel}
          </button>
          <button type="button" className="simmer-sweep" onClick={sweep} disabled={pot.length === 0 || cooking}>
            Empty pot
          </button>
        </div>
      </div>

      <section aria-labelledby="pantry-h" className="simmer-pantry">
        <h2 id="pantry-h">The pantry shelves</h2>
        <p className="simmer-hint">Drag a food into the pot, or tap it. Add the same food again for a bigger portion.</p>
        <ul className="simmer-pinches">
          {INGREDIENTS.map((ing, i) => {
            const qty = pot.find((p) => p.id === ing.id)?.qty ?? 0;
            const inPot = qty > 0;
            return (
              <li key={ing.id}>
                <button
                  type="button"
                  className="simmer-pinch"
                  aria-pressed={inPot}
                  aria-label={inPot ? `${ing.name}, ${qty} in the pot. Add another` : ing.name}
                  disabled={cooking}
                  onPointerDown={(e) => onPointerDown(e, ing.id)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerCancel}
                  onClick={(e) => onClick(e, ing.id)}
                  style={{ ...pigment(ing.category), animationDelay: `${(i % 7) * -0.8}s` }}
                >
                  <span className="simmer-mound">
                    <span className="simmer-food" aria-hidden>
                      {ing.emoji}
                    </span>
                    {qty > 0 && (
                      <span className="simmer-qty" aria-hidden>
                        ×{qty}
                      </span>
                    )}
                  </span>
                  <span className="simmer-pinch-name">{ing.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div ref={plateRef} className="simmer-dish">
        {dish && (
          <DishCard
            dish={dish}
            firstDiscovery={first}
            canReroll={!cooking}
            rerollLabel={`Another dish (${variant} of ${MAX_VARIANTS})`}
            onReroll={() => cook((variant % MAX_VARIANTS) + 1)}
          />
        )}
      </div>

      <Journal journal={journal} />

      <div className="simmer-creditarea">{credit}</div>

      {drag && (
        <div className="simmer-ghost" style={{ left: drag.x, top: drag.y }} aria-hidden>
          {INGREDIENT_BY_ID.get(drag.id)?.emoji}
        </div>
      )}
    </div>
  );
}
