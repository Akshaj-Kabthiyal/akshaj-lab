"use client";

import { useRef, useState } from "react";
import { RULER_END, type TimelineEntry } from "./data";

type Props = { entries: TimelineEntry[] };

const toIndex = ([y, m]: [number, number]) => y * 12 + (m - 1);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = ([y, m]: [number, number]) => `${MONTHS[m - 1]} ${y}`;
const KIND_LABEL = { work: "Work", education: "Education" } as const;

function durationOf(from: [number, number], to: [number, number] | null): string | null {
  if (!to) return null; // current role: end date is not fixed
  const months = toIndex(to) - toIndex(from);
  if (months < 1) return null;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} yr`, m && `${m} mo`].filter(Boolean).join(" ");
}

/** One card: a single entry, or consecutive entries at the same org (a career arc). */
type Group = {
  org: string;
  kind: TimelineEntry["kind"];
  /** Newest first, as in the data. */
  stages: TimelineEntry[];
  from: [number, number];
  to: [number, number] | null;
  range: string;
};

function groupEntries(entries: TimelineEntry[]): Group[] {
  const groups: Group[] = [];
  for (const e of entries) {
    const last = groups[groups.length - 1];
    if (last && last.org === e.org && last.kind === e.kind) last.stages.push(e);
    else groups.push({ org: e.org, kind: e.kind, stages: [e], from: e.from, to: e.to, range: e.range });
  }
  for (const g of groups) {
    if (g.stages.length < 2) continue;
    const newest = g.stages[0];
    const oldest = g.stages[g.stages.length - 1];
    g.from = oldest.from;
    g.to = newest.to;
    g.range = `${fmt(oldest.from)} – ${newest.to ? fmt(newest.to) : "now"}`;
  }
  return groups;
}

/**
 * Compact overview strip + single-track vertical list, linked.
 * Strip: two label-free lanes (work, education) so bars can never collide with
 * text. Pointer-only shortcut (aria-hidden, no tab stop); each bar has a 44px
 * touch target. Selecting a bar scrolls its card into view and a caption names
 * the selection.
 * List: one card per employer or school. Cards are the accessible controls:
 * those with detail toggle open (aria-expanded), the rest just highlight
 * (aria-pressed). Hover only previews; nothing depends on hover.
 */
export function Timeline({ entries }: Props) {
  const groups = groupEntries(entries);
  const [selected, setSelected] = useState<number | null>(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const focus = hovered ?? selected;

  const nowIdx = toIndex(RULER_END);
  const firstYear = Math.min(...entries.map((e) => e.from[0]));
  const min = firstYear * 12;
  const max = (RULER_END[0] + 1) * 12;
  const pct = (i: number) => ((i - min) / (max - min)) * 100;
  const years = Array.from({ length: RULER_END[0] - firstYear + 1 }, (_, i) => firstYear + i);
  const lanes = [
    { kind: "work", label: "Work" },
    { kind: "education", label: "Education" },
  ] as const;

  const focusGroup = selected === null ? null : groups[selected];

  const pickFromStrip = (gi: number) => {
    setSelected(gi);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cardRefs.current[gi]?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="space-y-10">
      <div aria-hidden="true" className="select-none">
        <div className="grid grid-cols-[4.75rem_1fr] gap-x-3">
          <div className="text-xs text-muted">
            {lanes.map((l) => (
              <p key={l.kind} className="flex h-11 items-center font-display">{l.label}</p>
            ))}
          </div>
          <div>
            <div className="relative border-b border-border">
              {years.map((y) => (
                <span
                  key={y}
                  className="absolute inset-y-0 w-px bg-border"
                  style={{ left: `${pct(y * 12)}%` }}
                />
              ))}
              {lanes.map((l) => (
                <div key={l.kind} className="relative h-11">
                  {groups.map((g, gi) => {
                    if (g.kind !== l.kind) return null;
                    const gLeft = pct(toIndex(g.from));
                    const gRight = pct(g.to ? toIndex(g.to) : nowIdx + 1);
                    const gWidth = Math.max(gRight - gLeft, 0.8);
                    const active = focus === gi;
                    return (
                      <span key={`${g.org}-${g.range}`}>
                        {g.stages.map((e) => {
                          const left = pct(toIndex(e.from));
                          const right = pct(e.to ? toIndex(e.to) : nowIdx + 1);
                          const width = Math.max(right - left, 0.8);
                          return (
                            <span
                              key={`${e.title}-${e.range}`}
                              className={`absolute top-2.5 h-6 rounded-full transition-shadow ${
                                e.kind === "work" ? "bg-accent" : "bg-muted"
                              } ${active ? "ring-2 ring-foreground" : ""}`}
                              // Small inset so touching stages (promotions) stay distinct.
                              style={{ left: `calc(${left}% + 1px)`, width: `calc(${width}% - 2px)`, minWidth: "10px" }}
                            />
                          );
                        })}
                        {/* One touch target per card, at least 44px wide, centred on its span. Different cards never overlap. */}
                        <button
                          type="button"
                          tabIndex={-1}
                          // Keep focus off this aria-hidden control; the cards are the accessible ones.
                          onMouseDown={(ev) => ev.preventDefault()}
                          onClick={() => pickFromStrip(gi)}
                          onMouseEnter={() => setHovered(gi)}
                          onMouseLeave={() => setHovered(null)}
                          className="absolute inset-y-0 -translate-x-1/2"
                          style={{ left: `${gLeft + gWidth / 2}%`, width: `max(${gWidth}%, 44px)` }}
                        />
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="relative mt-2 h-5 text-xs text-muted">
              {years.map((y, i) => (
                <span
                  key={y}
                  className={`absolute font-display ${i % 2 ? "max-sm:hidden" : ""}`}
                  style={{ left: `${pct(y * 12)}%` }}
                >
                  {y}
                </span>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-3 min-h-5 font-display text-sm text-muted">
          {focusGroup ? `${focusGroup.org} · ${focusGroup.range}` : "Select a bar or a card"}
        </p>
      </div>

      <ol>
        {groups.map((g, gi) => {
          const open = selected === gi;
          const last = gi === groups.length - 1;
          const work = g.kind === "work";
          const dur = durationOf(g.from, g.to);
          const hasDetail = g.stages.some((s) => s.details?.length);
          const hover = hovered === gi && !open;
          const cardClass = `col-start-2 rounded-lg border p-4 text-left transition-colors ${
            open ? "border-accent bg-surface" : hover ? "border-border bg-surface" : "border-border"
          }`;
          const body = (
            <>
              <span className={`flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-xs font-semibold text-muted`}>
                <span>{KIND_LABEL[g.kind]}</span>
                <span aria-hidden="true">·</span>
                <span>{g.range}</span>
                {dur && <span className="rounded-full border border-border px-2 py-0.5">{dur}</span>}
              </span>
              <span className="mt-1 flex items-start justify-between gap-3">
                <span className="block font-display text-lg font-bold">{g.org}</span>
                {hasDetail && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 12 12"
                    className={`mt-2 size-3 shrink-0 text-muted transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
                  >
                    <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              <ul className="mt-1 space-y-2">
                {g.stages.map((s) => (
                  <li key={s.title}>
                    <span className="font-semibold">{s.title}</span>
                    {g.stages.length > 1 && <span className="ml-2 text-sm text-muted">{s.range}</span>}
                    {open && s.details?.length ? (
                      <ul className="mt-1 space-y-1 text-muted">
                        {s.details.map((d) => <li key={d}>{d}</li>)}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            </>
          );
          return (
            <li key={`${g.org}-${g.range}`} className="relative grid grid-cols-[0.75rem_1fr] gap-x-4 pb-4">
              {/* Spine segment: runs from this dot to the next, and stops at the last one. */}
              {!last && (
                <span aria-hidden="true" className="absolute bottom-0 left-[0.34rem] top-7 w-px bg-border" />
              )}
              <span
                aria-hidden="true"
                className={`relative z-10 mt-[1.125rem] size-3 rounded-full border-2 border-background ring-1 ring-border ${
                  work ? "bg-accent" : "bg-muted"
                } ${open ? "ring-2 ring-foreground" : ""}`}
              />
              {hasDetail ? (
                <button
                  ref={(el) => {
                    cardRefs.current[gi] = el;
                  }}
                  type="button"
                  aria-expanded={open}
                  onClick={() => setSelected(open ? null : gi)}
                  onMouseEnter={() => setHovered(gi)}
                  onMouseLeave={() => setHovered(null)}
                  className={cardClass}
                >
                  {body}
                </button>
              ) : (
                // Nothing to reveal, so no button: it stays plain content, and the strip can still highlight it.
                <div
                  ref={(el) => {
                    cardRefs.current[gi] = el;
                  }}
                  onMouseEnter={() => setHovered(gi)}
                  onMouseLeave={() => setHovered(null)}
                  className={cardClass}
                >
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
