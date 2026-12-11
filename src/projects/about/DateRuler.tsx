import { RULER_END, type TimelineEntry } from "./data";

type Props = { entries: TimelineEntry[] };

const toIndex = ([y, m]: [number, number]) => y * 12 + (m - 1);

/**
 * Decorative ruler: each entry is a bar positioned by its real dates.
 * It carries no data beyond what the list below already says, so it is
 * hidden from assistive tech.
 */
export function DateRuler({ entries }: Props) {
  const nowIdx = toIndex(RULER_END);
  const firstYear = Math.min(...entries.map((e) => e.from[0]));
  const lastYear = RULER_END[0];
  const min = firstYear * 12;
  const max = (lastYear + 1) * 12;
  const pct = (i: number) => ((i - min) / (max - min)) * 100;
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);

  return (
    <div aria-hidden="true" className="select-none">
      <div className="relative h-24 border-b border-border sm:h-28">
        {entries.map((e, i) => {
          const start = toIndex(e.from);
          const end = e.to ? toIndex(e.to) : nowIdx;
          return (
            <div
              key={`${e.title}-${e.range}`}
              className={`absolute h-2.5 rounded-full ${e.kind === "work" ? "bg-accent" : "bg-muted/60"}`}
              style={{
                left: `${pct(start)}%`,
                width: `${Math.max(pct(end + 1) - pct(start), 0.8)}%`,
                top: `${8 + (i % 5) * 18}px`,
              }}
            />
          );
        })}
      </div>
      <div className="relative mt-2 h-5 text-xs text-muted">
        {years.map((y, i) => (
          <span
            key={y}
            className={`absolute font-display ${i % 2 && "max-sm:hidden"}`}
            style={{ left: `${pct(y * 12)}%` }}
          >
            {y}
          </span>
        ))}
      </div>
      <p className="mt-3 flex gap-5 text-sm text-muted">
        <span><span className="mr-2 inline-block size-2.5 rounded-full bg-accent" />Work</span>
        <span><span className="mr-2 inline-block size-2.5 rounded-full bg-muted/60" />Education</span>
      </p>
    </div>
  );
}