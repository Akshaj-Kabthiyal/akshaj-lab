"use client";

import Link from "next/link";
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

/* Fun: a small cooking pot (a nod to the Simmer game). Steam is faintly there at rest and rises on hover. */
function FunPreview() {
  const steam = (d: string, delay: number) => (
    <path
      d={d}
      className="stroke-accent opacity-60 transition-all duration-700 ease-out motion-reduce:transition-none group-hover:-translate-y-1.5 group-hover:opacity-100 group-focus-visible:-translate-y-1.5 group-focus-visible:opacity-100"
      style={{ transitionDelay: `${delay}ms` }}
    />
  );
  return (
    <svg
      aria-hidden
      viewBox="0 0 72 60"
      fill="none"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute left-5 top-5 h-14 w-[4.5rem] stroke-foreground/70 transition-colors duration-200 group-hover:stroke-background group-focus-visible:stroke-background sm:left-6 sm:top-6"
    >
      {steam("M26 18c-4-4 4-6 0-11", 0)}
      {steam("M36 18c-4-4 4-6 0-11", 120)}
      {steam("M46 18c-4-4 4-6 0-11", 240)}
      <path d="M12 26h48" />
      <path d="M14 26v14a14 14 0 0 0 14 14h16a14 14 0 0 0 14-14V26" />
      <path d="M14 31H7M58 31h7" />
      <path d="M32 22h8" />
    </svg>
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
  return (
    <Link
      href={room.href}
      className={`group relative flex h-full ${featured ? "min-h-72" : "min-h-64"} flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-5 transition-all duration-200 active:translate-y-0 active:scale-[0.99] hover:-translate-y-1 hover:border-foreground hover:bg-foreground hover:text-background focus-visible:-translate-y-1 focus-visible:bg-foreground focus-visible:text-background sm:p-6`}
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
