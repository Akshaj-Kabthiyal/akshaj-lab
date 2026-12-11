import Link from "next/link";
import { rooms } from "@/lib/routes";

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export function Hub() {
  return (
    <div className="space-y-12 sm:space-y-16">
      <section aria-labelledby="intro">
        <h1
          id="intro"
          className="text-[clamp(2.75rem,12vw,6rem)] font-extrabold leading-[0.95]"
        >
          akshaj<span className="text-accent">-</span>lab
        </h1>
        <p className="mt-6 max-w-xl font-serif text-2xl leading-snug sm:text-3xl">
          The personal site and playground of Akshaj Kabthiyal, in Bengaluru. Pick a door.
        </p>
      </section>

      {/* Hovering or focusing one door dims the others; touch users just tap. */}
      <ul className="grid gap-4 sm:grid-cols-3 sm:grid-rows-2 [&:has(a:hover)_li:not(:hover)]:opacity-50 [&:has(a:focus-visible)_li:not(:has(a:focus-visible))]:opacity-50">
        {rooms.map((r) => {
          const featured = r.status === "Live";
          return (
            <li
              key={r.href}
              className={`transition-opacity duration-200 ${featured ? "sm:col-span-2 sm:row-span-2" : ""}`}
            >
              <Link
                href={r.href}
                className="group flex h-full min-h-48 flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-all duration-200 hover:-translate-y-1 hover:border-foreground hover:bg-foreground hover:text-background focus-visible:-translate-y-1 focus-visible:bg-foreground focus-visible:text-background sm:p-6"
              >
                <div className="flex justify-end">
                  {r.status && (
                    <span className="rounded-full border border-current px-2.5 py-0.5 text-xs uppercase tracking-wider opacity-70">
                      {r.status}
                    </span>
                  )}
                </div>
                <div>
                  <h2
                    className={`font-display font-bold ${featured ? "text-4xl sm:text-6xl" : "text-3xl"}`}
                  >
                    {r.label}
                  </h2>
                  <p className="mt-2 max-w-sm text-muted transition-colors group-hover:text-background/80 group-focus-visible:text-background/80">
                    {r.blurb}
                  </p>
                  <Arrow className="mt-4 size-7 text-accent transition-transform duration-200 group-hover:translate-x-2 group-hover:text-background group-focus-visible:translate-x-2" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
