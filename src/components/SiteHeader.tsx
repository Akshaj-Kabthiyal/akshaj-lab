import Link from "next/link";
import { rooms } from "@/lib/routes";

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="font-semibold">
          akshaj-lab
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-4">
            {rooms.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="py-2 text-muted underline-offset-4 hover:text-foreground hover:underline">
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
