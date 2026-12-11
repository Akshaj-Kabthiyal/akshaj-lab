"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";
import { FoodArt } from "./art/FoodArt";
import { arc, spring, type Point } from "./motion";
import { SoundMeter } from "./SoundMeter";
import { enterKitchen, sfx } from "./sound";
import { DishCard } from "./DishCard";
import { comboKey, type PotItem } from "./comboKey";
import { INGREDIENTS, INGREDIENT_BY_ID, MAX_POT, MAX_QTY, MAX_VARIANTS } from "./ingredients";
import { Journal } from "./Journal";
import { RecipeDialog } from "./RecipeDialog";
import { Hearth, type HearthPhase } from "./Hearth";
import { CATEGORY_COLOR } from "./palette";
import { usePlayer } from "./usePlayer";
import type { CookResponse, Dish } from "./types";

/** A cook never feels instant: the swirl always gets this long, even on a cache hit. */
const MIN_COOK_MS = 1900;
/** A dish already in your recipe book gets a short swirl: the ceremony is for discoveries. */
const KNOWN_COOK_MS = 700;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pigment = (category: keyof typeof CATEGORY_COLOR) => ({ "--pig": CATEGORY_COLOR[category] }) as React.CSSProperties;

type Drag = { id: string };
type Flyer = { key: number; id: string; from: Point; to: Point };

export function Kitchen({
  title,
  intro,
  credit,
}: {
  title: React.ReactNode;
  intro: React.ReactNode;
  credit: React.ReactNode;
}) {
  const { playerId, journal, remember, forget } = usePlayer();
  const [pot, setPot] = useState<PotItem[]>([]);
  const [dish, setDish] = useState<Dish | null>(null);
  const [first, setFirst] = useState(false);
  /** The card on show was reopened from the recipe book, not just cooked. */
  const [fromBook, setFromBook] = useState(false);
  const [variant, setVariant] = useState(1);
  const [phase, setPhase] = useState<HearthPhase>("idle");
  const [introOpen, setIntroOpen] = useState(false);
  /** The pot as it was before Empty pot / Escape, so a slip can be taken back. */
  const [swept, setSwept] = useState<PotItem[] | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [over, setOver] = useState(false);
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const [splashKey, setSplashKey] = useState(0);
  const [tipKey, setTipKey] = useState(0);
  const [emptying, setEmptying] = useState(false);
  const tipping = useRef(false);
  const flyerKey = useRef(0);

  // The drag ghost follows the pointer through motion values (no re-render per
  // move) and tilts with horizontal speed, like a thing being carried.
  const ghostX = useMotionValue(0);
  const ghostY = useMotionValue(0);
  const ghostTilt = useSpring(useTransform(useVelocity(ghostX), [-1600, 1600], [-18, 18], { clamp: true }), {
    stiffness: 300,
    damping: 22,
  });

  const potRef = useRef<HTMLDivElement>(null);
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

  /** The food is lobbed from `from` into the pot; when it lands the broth splashes (skipped when motion is reduced). */
  function flyToPot(from: Point, id: string) {
    const pot = potRef.current?.getBoundingClientRect();
    if (!pot || prefersReducedMotion()) return;
    const to = { x: pot.left + pot.width * 0.54, y: pot.top + pot.height * 0.55 };
    setFlyers((f) => [...f, { key: ++flyerKey.current, id, from, to }]);
  }

  function landed(key: number) {
    setFlyers((f) => f.filter((x) => x.key !== key));
    setSplashKey((k) => k + 1);
  }

  function resetResult() {
    setSwept(null);
    setNote(null);
    setDish(null);
    setFromBook(false);
    setPhase("idle");
  }

  /**
   * Tap, click, Enter or drop: put one more of the food in. Adding a food that
   * is already in the pot makes the portion bigger (up to MAX_QTY) instead of
   * taking another slot, so 3 garlic become one big garlic.
   */
  function add(id: string, from?: Point) {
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
    if (from) flyToPot(from, id);
    sfx.plop(from && !prefersReducedMotion() ? 0.28 : 0);
  }

  function undoSweep() {
    if (!swept) return;
    sfx.tick();
    setPot(swept);
    setSwept(null);
  }

  /** Load a suggested combo into the pot (from the empty recipe book). */
  function tryCombo(ids: string[]) {
    if (cooking) return;
    resetResult();
    sfx.plop(0);
    setPot(ids.map((id) => ({ id, qty: 1 })));
  }

  /** Take one portion back out; the food leaves the pot when its last portion goes. */
  function lessen(id: string) {
    if (cooking) return;
    resetResult();
    sfx.tick();
    setPot(pot.flatMap((p) => (p.id !== id ? [p] : p.qty > 1 ? [{ ...p, qty: p.qty - 1 }] : [])));
  }

  function sweep() {
    if (cooking || tipping.current) return;
    const before = pot;
    const clear = () => {
      setSwept(before.length ? before : null);
      setPot([]);
      setDish(null);
      setFromBook(false);
      setPhase("idle");
      setNote(null);
      tipping.current = false;
      setEmptying(false);
    };
    if (!pot.length) return clear();
    sfx.tick();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return clear();
    // Tip the pot first and let the foods fall out, then clear the state.
    tipping.current = true;
    setTipKey((k) => k + 1);
    setEmptying(true);
    // Clear once the pot is well tilted, so the foods slide out as it tips rather than before.
    window.setTimeout(clear, 240);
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
    ghostX.set(e.clientX);
    ghostY.set(e.clientY);
    setDrag((d) => (d?.id === p.id ? d : { id: p.id }));
    setOver(isOverPot(e.clientX, e.clientY));
  }

  function onPointerUp(e: React.PointerEvent<HTMLButtonElement>) {
    const p = press.current;
    press.current = null;
    if (!p?.active) return;
    suppressClick.current = true; // the click that follows a drag must not add again
    setDrag(null);
    setOver(false);
    if (isOverPot(e.clientX, e.clientY)) add(p.id, { x: e.clientX, y: e.clientY });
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
    const r = e.currentTarget.getBoundingClientRect();
    add(id, { x: r.left + r.width / 2, y: r.top + r.height * 0.4 });
  }

  function closeRecipe() {
    if (cooking) return;
    setDish(null);
    setFromBook(false);
    setPhase("idle");
  }

  function removeRecipe(d: Dish) {
    forget(d.id);
    if (dish?.id === d.id) closeRecipe();
  }

  /** Reopen an old recipe from the book. It comes from this browser's saved copy, so it costs nothing. */
  function openRecipe(d: Dish) {
    if (cooking) return;
    setNote(null);
    setDish(d);
    setFirst(false);
    setFromBook(true);
  }

  async function cook(nextVariant: number, items: PotItem[] = pot) {
    if (cooking) return;
    if (items.length === 0) {
      setNote("The pot's empty. Tap something on the shelves.");
      return;
    }
    setNote(null);
    setDish(null);
    setFromBook(false);
    setPhase("cooking");
    const stopSizzle = sfx.sizzle();
    const started = Date.now();
    const key = comboKey(items);
    const known = journal.some((d) => d.comboKey === key && d.variant === nextVariant);
    const floor = known ? KNOWN_COOK_MS : MIN_COOK_MS;
    try {
      const res = await fetch("/api/simmer/cook", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ingredients: items.map((p) => (p.qty > 1 ? `${p.id}:${p.qty}` : p.id)), variant: nextVariant, playerId }),
      });
      const data = (await res.json()) as CookResponse;
      const left = floor - (Date.now() - started);
      if (left > 0 && !prefersReducedMotion()) await wait(left);
      stopSizzle();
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
      sfx.chime(data.dish.isDubious ? "E" : data.dish.stats.grade, data.firstDiscovery || data.dish.stats.chefsTouch);
    } catch {
      stopSizzle();
      setPhase("idle");
      setNote("The kitchen didn't answer. Try again in a moment.");
    }
  }

  // Ambient fire sound lives as long as the kitchen is on screen.
  useEffect(() => enterKitchen(), []);

  // Escape empties the pot: a keyboard-friendly reset.
  const sweepRef = useRef(sweep);
  useEffect(() => {
    sweepRef.current = sweep;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Escape inside the recipe pop-up just closes it, and inside the volume control it just closes that.
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector("dialog[open]") || (e.target as Element | null)?.closest?.(".simmer-sound")) return;
      sweepRef.current();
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
    <MotionConfig reducedMotion="user">
    <div className="simmer-grid">
      <div className="simmer-title">
        <SoundMeter />
        {title}
      </div>
      {/* Once food is in the pot, shrink the intro to its first line to save space; "More" brings it back. */}
      {/* On a phone the intro sits right under the title, clamped to two lines; "More" opens it. */}
      <div
        className="simmer-intro"
        data-compact={(pot.length > 0 && !introOpen) || undefined}
        data-open={introOpen || undefined}
        data-pot={pot.length > 0 || undefined}
      >
        <div id="simmer-intro-text">{intro}</div>
        <button type="button" className="simmer-intro-more" aria-expanded={introOpen} aria-controls="simmer-intro-text" onClick={() => setIntroOpen((o) => !o)}>
          {introOpen ? "Less" : "More"}
        </button>
      </div>

      <div className="simmer-potcol">
        <motion.div
          ref={potRef}
          className="simmer-pot"
          data-over={over || undefined}
          animate={{ scale: over ? 1.03 : 1, rotate: over ? -0.8 : 0 }}
          transition={spring.bouncy}
        >
          <Hearth
            items={pot}
            phase={phase}
            emoji={dish?.emoji}
            firstDiscovery={phase === "done" && first}
            chefsTouch={phase === "done" && !!dish?.stats.chefsTouch}
            confetti={phase === "done" && !dish?.isDubious && (dish?.stats.grade === "A" || !!dish?.stats.chefsTouch)}
            bloomKey={dish?.id}
            splashKey={splashKey}
            tipKey={tipKey}
            spilling={emptying}
            label={
              pot.length
                ? `Cooking pot with ${pot.length} of ${MAX_POT} foods, ${portions} portions in all`
                : "Empty cooking pot over the fire"
            }
          />
        </motion.div>

        {pot.length === 0 && (
          <p className="simmer-pot-hint">
            Your pot is empty. <span className="simmer-fine">Tap or drag food in.</span>
            <span className="simmer-coarse">Tap a food to drop it in.</span>
          </p>
        )}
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
          {note ?? (swept ? "Pot emptied." : null)}
          {swept && !note && (
            <button type="button" className="simmer-undo" onClick={undoSweep}>
              Undo
            </button>
          )}
        </p>

        <div className="simmer-cookbar">
          {/* Phone only: the pot is scrolled away while you shop the shelves, so keep a visual tally beside Cook.
              Decorative; the "In the pot" list above is the accessible control. */}
          {pot.length > 0 && (
            <div className="simmer-strip" aria-hidden>
              {pot.map(({ id, qty }) => {
                const ing = INGREDIENT_BY_ID.get(id)!;
                return (
                  <motion.span
                    key={`${id}-${qty}`}
                    className="simmer-strip-item"
                    style={pigment(ing.category)}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={spring.bouncy}
                  >
                    <FoodArt id={id} size={28} />
                    {qty > 1 && <b>×{qty}</b>}
                  </motion.span>
                );
              })}
            </div>
          )}
          <motion.button
            type="button"
            className="simmer-cook"
            onClick={() => cook(1)}
            disabled={cooking}
            whileTap={{ scale: 0.96 }}
            transition={spring.snappy}
          >
            {cookLabel}
          </motion.button>
          <button type="button" className="simmer-sweep" onClick={sweep} disabled={pot.length === 0 || cooking}>
            Empty pot
          </button>
        </div>
      </div>

      <section aria-labelledby="pantry-h" className="simmer-pantry">
        <h2 id="pantry-h">The pantry shelves</h2>
        {/* Touch is tap-only (a drag would fight page scroll), so the copy follows the pointer. */}
        <p className="simmer-hint">
          <span className="simmer-fine">Drag a food into the pot, or tap it. Add the same food again for a bigger portion.</span>
          <span className="simmer-coarse">Tap a food to drop it in the pot. Tap it again for a bigger portion.</span>
        </p>
        <ul className="simmer-pinches">
          {INGREDIENTS.map((ing, i) => {
            const qty = pot.find((p) => p.id === ing.id)?.qty ?? 0;
            const inPot = qty > 0;
            return (
              <li key={ing.id}>
                <motion.button
                  type="button"
                  className="simmer-pinch"
                  whileTap={{ scale: 0.93 }}
                  transition={spring.snappy}
                  data-in-pot={inPot || undefined}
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
                    <FoodArt id={ing.id} className="simmer-food" />
                    {qty > 0 && (
                      <span className="simmer-qty" aria-hidden>
                        ×{qty}
                      </span>
                    )}
                  </span>
                  <span className="simmer-pinch-name">{ing.name}</span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </section>

      {dish && (
        <RecipeDialog key={dish.id} delay={fromBook || prefersReducedMotion() ? 0 : first ? 900 : 450} onClose={closeRecipe}>
          <DishCard
            dish={dish}
            firstDiscovery={first}
            canReroll={!cooking}
            rerollLabel={`Another dish (${variant} of ${MAX_VARIANTS})`}
            onReroll={() => cook((variant % MAX_VARIANTS) + 1)}
            shared={fromBook}
            onNew={sweep}
            onClose={closeRecipe}
          />
        </RecipeDialog>
      )}

      <Journal
        journal={journal}
        onOpen={openRecipe}
        onRemove={removeRecipe}
        onRestore={remember}
        onTry={tryCombo}
        openId={fromBook ? dish?.id : undefined}
      />

      <div className="simmer-creditarea">{credit}</div>

      <AnimatePresence>
        {drag && (
          <motion.div
            key="ghost"
            className="simmer-ghost"
            style={{ x: ghostX, y: ghostY, rotate: ghostTilt }}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: over ? 1.2 : 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.12 } }}
            transition={spring.snappy}
            aria-hidden
          >
            <FoodArt id={drag.id} size={56} />
          </motion.div>
        )}
      </AnimatePresence>

      {flyers.map((f) => {
        const near = Math.hypot(f.to.x - f.from.x, f.to.y - f.from.y) < 160;
        return (
          <motion.div
            key={f.key}
            className="simmer-flyer"
            style={{ left: f.from.x, top: f.from.y }}
            initial={{ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }}
            animate={{ ...arc(f.from, f.to, near ? 36 : 80), scale: [1, 1.1, 0.5], rotate: [0, 90, 200], opacity: [1, 1, 0.9] }}
            transition={{ duration: near ? 0.26 : 0.42, times: [0, 0.5, 1], ease: ["easeOut", "easeIn"] }}
            onAnimationComplete={() => landed(f.key)}
            aria-hidden
          >
            <FoodArt id={f.id} size={44} />
          </motion.div>
        );
      })}
    </div>
    </MotionConfig>
  );
}
