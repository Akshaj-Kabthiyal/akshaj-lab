"use client";

import { useState } from "react";
import { RULER_END, type TimelineEntry } from "./data";

type Props = { entries: TimelineEntry[] };

const toIndex = ([y, m]: [number, number]) => y * 12 + (m - 1);

function duration(e: TimelineEntry): string | null {
  if (!e.to) return null; // current role: end date is not fixed
  const months = toIndex(e.to) - toIndex(e.from);
  if (months < 1) return null;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} yr`, m && `${m} mo`].filter(Boolean).join(" ");
}

/**
 * Date ruler + list, linked. Selecting a bar (pointer/touch) or a row
 * (pointer/keyboard) highlights both and expands that row. Hover previews
 * the same highlight, but nothing depends on hover.
 * Bars are pointer-only shortcuts (aria-hidden, no tab stop); the rows are
 * the accessible controls, so keyboard and screen-reader users lose nothing.
 */
export function Timeline({ entries }: Props) {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const focus = hovered ?? selected;

  const nowIdx = toIndex(RULER_END);
  const firstYear = Math.min(...entries.map((e) => e.from[0]));
  const min = firstYear * 12;
  const max = (RULER_END[0] + 1) * 12;
  const pct = (i: number) => ((i - min) / (max - min)) * 100;
  const years = Array.from({ length: RULER_END[0] - firstYear + 1 }, (_, i) => firstYear + i);

  return (
    <div className="space-y-8">
      <div aria-hidden="true" className="select-none">
        <div className="relative h-24 border-b border-border sm:h-28">
          {entries.map((e, i) => {
            const start = toIndex(e.from);
            const end = e.to ? toIndex(e.to) : nowIdx;
            const left = pct(start);
            const width = Math.max(pct(end + 1) - left, 0.8);
            const active = focus === i;
            return (
              <div key={`${e.title}-${e.range}`}>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setSelected(i)}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  className="absolute flex h-6 items-center transition-opacity"
                  style={{ left: `${left}%`, width: `${width}%`, top: `${2 + (i % 5) * 18}px`, opacity: active ? 1 : 0.45 }}
                >
                  <span
                    className={`block h-2.5 w-full rounded-full transition-all ${
                      e.kind === "work" ? "bg-accent" : "bg-muted"
                    } ${active ? "h-3.5 ring-2 ring-foreground" : ""}`}
                  />
                </button>
                {active && (
                  <span
                    className="pointer-events-none absolute z-10 whitespace-nowrap rounded bg-foreground px-2 py-0.5 font-display text-[10px] font-semibold text-background"
                    style={{
                      ...(left > 60 ? { right: `${100 - (left + width)}%` } : { left: `${left}%` }),
                      top: `${-14 + (i % 5) * 18}px`,
                    }}
                  >
                    {e.title}
                  </span>
                )}
              </div>
            );
          })}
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
        <p className="mt-3 flex gap-5 text-sm text-muted">
          <span><span className="mr-2 inline-block size-2.5 rounded-full bg-accent" />Work</span>
          <span><span className="mr-2 inline-block size-2.5 rounded-full bg-muted" />Education</span>
        </p>
      </div>

      <ol className="border-t border-border">
        {entries.map((e, i) => {
          const open = selected === i;
          const lit = focus === i;
          const dur = duration(e);
          return (
            <li key={`${e.title}-${e.range}`} className="border-b border-border">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setSelected(i)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                className={`grid w-full gap-1 px-3 py-4 text-left transition-colors sm:grid-cols-[14rem_1fr] sm:gap-6 ${
                  lit ? "bg-foreground text-background" : ""
                }`}
              >
                <span className={`font-display text-xs font-semibold ${lit ? "" : "text-muted"}`}>{e.range}</span>
                <span>
                  <span className="block font-display text-lg font-bold">{e.title}</span>
                  <span className={`block ${lit ? "text-background/80" : "text-muted"}`}>{e.org}</span>
                </span>
              </button>
              {open && (e.details?.length || dur) && (
                <div className="grid gap-1 px-3 pb-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
                  <span className="hidden sm:block" />
                  <ul className="space-y-1 text-muted">
                    {dur && <li>About {dur}.</li>}
                    {e.details?.map((d) => <li key={d}>{d}</li>)}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}