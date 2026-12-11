import Link from "next/link";
import { rooms } from "@/lib/routes";

export function Hub() {
  return (
    <div className="space-y-14 sm:space-y-20">
      <section aria-labelledby="intro">
        <p className="text-sm uppercase tracking-widest text-accent">One site, many rooms</p>
        <h1
          id="intro"
          className="mt-3 text-[clamp(2.75rem,12vw,7rem)] font-extrabold leading-[0.95]"
        >
          akshaj
          <span className="text-accent">-</span>
          lab
        </h1>
        <p className="mt-6 max-w-xl font-serif text-2xl leading-snug sm:text-3xl">
          A personal site and playground. Pick a door.
        </p>
      </section>

      {/* Hovering or focusing one door dims the others; touch users just tap. */}
      <ul className="grid gap-4 sm:grid-cols-3 [&:has(a:hover)_li:not(:hover)]:opacity-50 [&:has(a:focus-visible)_li:not(:has(a:focus-visible))]:opacity-50">
        {rooms.map((r, i) => (
          <li key={r.href} className="transition-opacity duration-200">
            <Link
              href={r.href}
              className="group flex h-full min-h-56 flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-all duration-200 hover:-translate-y-1 hover:border-foreground hover:bg-foreground hover:text-background focus-visible:-translate-y-1 focus-visible:bg-foreground focus-visible:text-background sm:min-h-72"
            >
              <div className="flex items-start justify-between">
                <span className="font-display text-sm text-accent transition-colors group-hover:text-background/60 group-focus-visible:text-background/60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {r.status && (
                  <span className="rounded-full border border-current px-2.5 py-0.5 text-xs uppercase tracking-wider opacity-70">
                    {r.status}
                  </span>
                )}
              </div>
              <div>
                <h2 className="font-display text-3xl font-bold sm:text-4xl">{r.label}</h2>
                <p className="mt-2 text-muted transition-colors group-hover:text-background/80 group-focus-visible:text-background/80">
                  {r.blurb}
                </p>
                <span
                  aria-hidden
                  className="mt-4 inline-block text-2xl text-accent transition-transform duration-200 group-hover:translate-x-2 group-hover:text-background group-focus-visible:translate-x-2"
                >
                  →
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
