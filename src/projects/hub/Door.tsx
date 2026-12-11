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

function CraftPreview() {
  const chip =
    "rounded-full border border-current px-2.5 py-0.5 text-xs transition-transform duration-500 ease-out motion-reduce:transition-none";
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-5 top-5 hidden items-center gap-1 text-background/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:flex"
    >
      <span className={`${chip} -translate-x-1 group-hover:translate-x-3`}>fire</span>
      <span className="w-4 text-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">+</span>
      <span className={`${chip} translate-x-1 group-hover:-translate-x-3`}>water</span>
      <span className="ml-1 scale-50 rounded-full bg-accent px-2.5 py-0.5 text-xs text-background opacity-0 transition-all delay-300 duration-300 ease-out group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none">
        steam
      </span>
    </div>
  );
}

function FogPreview() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background-image:radial-gradient(currentColor_1.5px,transparent_1.5px)] [background-size:16px_16px] text-background/40"
      />
      {/* Fog layer: opaque cream with a hole that follows the pointer. */}
      <div
        aria-hidden
        data-fog
        className="pointer-events-none absolute inset-0 bg-foreground opacity-0 transition-opacity duration-300 group-hover:opacity-100 [mask-image:radial-gradient(circle_60px_at_var(--x,50%)_var(--y,50%),transparent_0,#000_100%)]"
      />
    </>
  );
}

export function Door({
  room,
  preview,
  featured,
}: {
  room: Room;
  preview?: "ruler" | "fog" | "craft";
  featured: boolean;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  function onMove(e: React.PointerEvent) {
    if (preview !== "fog" || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--x", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--y", `${e.clientY - r.top}px`);
  }

  return (
    <Link
      ref={ref}
      href={room.href}
      onPointerMove={onMove}
      className="group relative flex h-full min-h-48 flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-5 transition-all duration-200 hover:-translate-y-1 hover:border-foreground hover:bg-foreground hover:text-background focus-visible:-translate-y-1 focus-visible:bg-foreground focus-visible:text-background sm:p-6"
    >
      {preview === "ruler" && <RulerPreview />}
      {preview === "craft" && <CraftPreview />}
      {preview === "fog" && <FogPreview />}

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
