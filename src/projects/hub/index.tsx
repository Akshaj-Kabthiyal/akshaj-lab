import Link from "next/link";
import { rooms } from "@/lib/routes";

export function Hub() {
  return (
    <div className="space-y-8">
      <section aria-labelledby="intro">
        <h1 id="intro" className="text-3xl font-bold sm:text-4xl">akshaj-lab</h1>
        <p className="mt-2 text-muted">
          A personal site and playground. Pick a door.
        </p>
      </section>
      <ul className="grid gap-4 sm:grid-cols-3">
        {rooms.map((r) => (
          <li key={r.href}>
            <Link
              href={r.href}
              className="block h-full rounded-lg border border-border p-4 transition-colors hover:border-accent"
            >
              <h2 className="text-lg font-semibold">{r.label}</h2>
              <p className="mt-1 text-sm text-muted">{r.blurb}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
