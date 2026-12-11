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
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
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

  const focusGroup = focus === null ? null : groups[focus];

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
                  {groups.map((g, gi) =>
                    g.kind !== l.kind
                      ? null
                      : g.stages.map((e) => {
                          const left = pct(toIndex(e.from));
                          const right = pct(e.to ? toIndex(e.to) : nowIdx + 1);
                          const width = Math.max(right - left, 0.8);
                          const active = focus === gi;
                          return (
                            <span key={`${e.title}-${e.range}`}>
                              {/* Visible bar. */}
                              <span
                                className={`absolute top-2.5 h-6 rounded-full border-2 border-background transition-shadow ${
                                  e.kind === "work" ? "bg-accent" : "bg-muted"
                                } ${active ? "ring-2 ring-foreground" : ""}`}
                                style={{ left: `${left}%`, width: `${width}%`, minWidth: "10px" }}
                              />
                              {/* Touch target: at least 44px wide, centred on the bar. */}
                              <button
                                type="button"
                                tabIndex={-1}
                                onClick={() => pickFromStrip(gi)}
                                onMouseEnter={() => setHovered(gi)}
                                onMouseLeave={() => setHovered(null)}
                                className="absolute inset-y-0 -translate-x-1/2"
                                style={{ left: `${left + width / 2}%`, width: `max(${width}%, 44px)` }}
                              />
                            </span>
                          );
                        }),
                  )}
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
          const tint = !open && hovered === gi ? "bg-surface" : "";
          const grouped = g.stages.length > 1;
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
              <button
                ref={(el) => {
                  cardRefs.current[gi] = el;
                }}
                type="button"
                {...(hasDetail ? { "aria-expanded": open } : { "aria-pressed": open })}
                onClick={() => setSelected(open ? null : gi)}
                onMouseEnter={() => setHovered(gi)}
                onMouseLeave={() => setHovered(null)}
                className={`col-start-2 rounded-lg border border-border p-4 text-left transition-colors ${
                  open ? "bg-foreground text-background" : tint
                }`}
              >
                <span className={`flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-xs font-semibold ${open ? "" : "text-muted"}`}>
                  <span>{KIND_LABEL[g.kind]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{g.range}</span>
                  {dur && (
                    <span className={`rounded-full border px-2 py-0.5 ${open ? "border-background/40" : "border-border"}`}>{dur}</span>
                  )}
                </span>
                {grouped ? (
                  <>
                    <span className="mt-1 block font-display text-lg font-bold">{g.org}</span>
                    <ul className="mt-2 space-y-2">
                      {g.stages.map((s) => (
                        <li key={s.title}>
                          <span className="font-semibold">{s.title}</span>
                          <span className={`ml-2 text-sm ${open ? "text-background/85" : "text-muted"}`}>{s.range}</span>
                          {open && s.details?.length ? (
                            <ul className="mt-1 space-y-1 text-background/80">
                              {s.details.map((d) => <li key={d}>{d}</li>)}
                            </ul>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <>
                    <span className="mt-1 block font-display text-lg font-bold">{g.stages[0].title}</span>
                    <span className={`block font-medium ${open ? "text-background/85" : "text-muted"}`}>{g.org}</span>
                    {open && g.stages[0].details?.length ? (
                      <ul className="mt-3 space-y-1.5 text-background/80">
                        {g.stages[0].details.map((d) => <li key={d}>{d}</li>)}
                      </ul>
                    ) : null}
                  </>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
