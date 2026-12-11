"use client";

import Link from "next/link";
import { useRef } from "react";
import type { Room } from "@/lib/routes";

/* Hover previews are decoration only (aria-hidden); the door works the same without them. */

const RULER = [
  { left: "4%", width: "34%" },
  { left: "30%", width: "22%" },
  { left: "44%", width: "12%" },
  { left: "52%", width: "26%" },
  { left: "74%", width: "22%", accent: true },
];

function RulerPreview() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-6 top-14 hidden space-y-2 sm:block">
      {RULER.map((b, i) => (
        <div key={i} className="relative h-3">
          <span
            className={`absolute inset-y-0 origin-left scale-x-0 rounded-sm transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none ${
              b.accent ? "bg-accent" : "bg-background/25"
            }`}
            style={{ left: b.left, width: b.width, transitionDelay: `${i * 70}ms` }}
          />
        </div>
      ))}
    </div>
  );
}

/* Fun: a fogged playground. The cursor wipes the fog away and finds the toys hiding in it. */
const FUN_CHIPS = [
  { t: "fog", x: "58%", y: "14%", r: "-6deg" },
  { t: "craft", x: "74%", y: "32%", r: "5deg" },
  { t: "fire", x: "46%", y: "46%", r: "-4deg" },
  { t: "+", x: "60%", y: "50%", r: "0deg", plain: true },
  { t: "water", x: "66%", y: "58%", r: "6deg" },
  { t: "steam", x: "82%", y: "66%", r: "-5deg", accent: true },
  { t: "map", x: "36%", y: "24%", r: "4deg" },
  { t: "?", x: "88%", y: "18%", r: "-8deg", accent: true },
];

function FunPreview() {
  // Light-on-dark at rest, flips to dark-on-cream when the card is hovered or focused.
  const pill = (accent?: boolean) =>
    accent
      ? "bg-accent text-background"
      : "border-2 border-foreground/40 text-foreground/70 group-hover:border-background/70 group-hover:text-background group-focus-visible:border-background/70 group-focus-visible:text-background";
  return (
    <>
      {/* Phones: a small static row, since there's no hover. */}
      <div aria-hidden className="pointer-events-none absolute left-5 top-16 flex items-center gap-2 text-sm font-semibold sm:hidden">
        <span className={`rounded-full px-3 py-0.5 ${pill()}`}>fire</span>
        <span className="text-foreground/50">+</span>
        <span className={`rounded-full px-3 py-0.5 ${pill()}`}>water</span>
        <span className="text-foreground/50">=</span>
        <span className={`rounded-full px-3 py-0.5 ${pill(true)}`}>steam</span>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:block [background-image:radial-gradient(currentColor_1.5px,transparent_1.5px)] [background-size:18px_18px] text-background/25"
      />
      {/* Toys scattered on the card, visible at rest so the card isn't empty. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden sm:block">
        {FUN_CHIPS.map((c) =>
          c.plain ? (
            <span key={c.t} className="absolute text-xl font-bold text-foreground/40 group-hover:text-background/60" style={{ left: c.x, top: c.y }}>
              {c.t}
            </span>
          ) : (
            <span
              key={c.t}
              className={`absolute rounded-full px-3 py-1 text-sm font-semibold ${pill(c.accent)}`}
              style={{ left: c.x, top: c.y, rotate: c.r }}
            >
              {c.t}
            </span>
          ),
        )}
      </div>
      {/* Fog layer: appears on hover, opaque cream with a hole that follows the pointer. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden bg-foreground opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:block [mask-image:radial-gradient(circle_110px_at_var(--x,70%)_var(--y,40%),transparent_0,transparent_70%,#000_100%)]"
      />
    </>
  );
}

/* Serious: quiet, ruled lines draw in like a document. */
function LinesPreview() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-5 top-14 hidden space-y-2 sm:block">
      {[100, 82, 92, 60].map((w, i) => (
        <span
          key={i}
          className="block h-px origin-left scale-x-0 bg-background/40 transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
          style={{ width: `${w}%`, transitionDelay: `${i * 90}ms` }}
        />
      ))}
    </div>
  );
}

export function Door({
  room,
  preview,
  featured,
}: {
  room: Room;
  preview?: "ruler" | "fun" | "lines";
  featured: boolean;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  function onMove(e: React.PointerEvent) {
    if (preview !== "fun" || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--x", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--y", `${e.clientY - r.top}px`);
  }

  return (
    <Link
      ref={ref}
      href={room.href}
      onPointerMove={onMove}
      className={`group relative flex h-full ${featured ? "min-h-72" : "min-h-48"} flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-5 transition-all duration-200 active:translate-y-0 active:scale-[0.99] hover:-translate-y-1 hover:border-foreground hover:bg-foreground hover:text-background focus-visible:-translate-y-1 focus-visible:bg-foreground focus-visible:text-background sm:p-6`}
    >
      {preview === "ruler" && <RulerPreview />}
      {preview === "fun" && <FunPreview />}
      {preview === "lines" && <LinesPreview />}

      <div className="relative flex justify-end">
        {room.status && (
          <span className="rounded-full border border-current px-2.5 py-0.5 text-xs uppercase tracking-wider opacity-70">
            {room.status}
          </span>
        )}
      </div>
      <div className="relative">
        <h2 className={`font-display font-bold ${featured ? "text-4xl sm:text-6xl" : "text-3xl"}`}>
          {room.label}
        </h2>
        <p className="mt-2 max-w-sm text-muted transition-colors group-hover:text-background/80 group-focus-visible:text-background/80">
          {room.blurb}
        </p>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mt-4 size-7 text-accent transition-transform duration-200 group-hover:translate-x-2 group-hover:text-background group-focus-visible:translate-x-2"
        >
          <path d="M4 12h15M13 6l6 6-6 6" />
        </svg>
      </div>
    </Link>
  );
}
