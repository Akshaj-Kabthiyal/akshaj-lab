import Link from "next/link";
import { funRooms } from "@/lib/routes";
import { SimmerArt } from "./SimmerArt";

export function Fun() {
  return (
    <article className="space-y-10">
      <header>
        <h1 className="text-[clamp(2.5rem,10vw,5rem)]">Fun</h1>
        <p className="mt-4 max-w-xl font-serif text-2xl leading-snug sm:text-3xl">
          Games, maps and toys I&apos;m playing with. More rooms get added here over time.
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {funRooms.map((r) => (
          <li key={r.href}>
            <Link
              href={r.href}
              className={`group relative flex h-full min-h-44 flex-col justify-between overflow-hidden rounded-2xl border border-border p-5 transition-all duration-200 hover:-translate-y-1 focus-visible:-translate-y-1 ${
                r.art
                  ? "bg-surface text-foreground hover:border-accent focus-visible:border-accent"
                  : "bg-surface hover:border-foreground hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background"
              }`}
            >
              {r.art === "simmer" && <SimmerArt />}
              <span className="relative self-end rounded-full border border-current px-2.5 py-0.5 text-xs uppercase tracking-wider opacity-70">
                {r.status}
              </span>
              <span className="relative">
                <span className="block font-display text-3xl font-bold">{r.label}</span>
                <span
                  className={`mt-2 block ${
                    r.art ? "text-foreground/80" : "text-muted group-hover:text-background/80 group-focus-visible:text-background/80"
                  }`}
                >
                  {r.blurb}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
