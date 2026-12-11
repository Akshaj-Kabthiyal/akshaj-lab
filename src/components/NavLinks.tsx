"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { rooms, children } from "@/lib/routes";

/** The same links with no page marked current: shown while the path streams in. */
export function NavLinksStatic() {
  return <Links pathname={null} />;
}

export function NavLinks() {
  return <Links pathname={usePathname()} />;
}

function Links({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex gap-5">
      {rooms.map((r) => {
        const current = pathname === r.href || (pathname !== null && (children[r.href] ?? []).includes(pathname));
        return (
          <li key={r.href}>
            <Link
              href={r.href}
              aria-current={current ? "page" : undefined}
              className={`inline-block py-2 font-display text-xs font-semibold underline-offset-8 hover:text-foreground ${
                current ? "text-foreground underline decoration-accent decoration-2" : "text-muted"
              }`}
            >
              {r.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}