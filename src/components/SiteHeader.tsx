import Link from "next/link";
import { Suspense } from "react";
import { NavLinks, NavLinksStatic } from "./NavLinks";
import { FlashbangToggle } from "./FlashbangToggle";

export function SiteHeader() {
  return (
    <header>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 sm:px-8">
        <Link href="/" className="py-2 font-text text-base font-bold tracking-tight">
          akshaj-lab
        </Link>
        <div className="flex items-center gap-5">
          <nav aria-label="Main">
            <Suspense fallback={<NavLinksStatic />}>
              <NavLinks />
            </Suspense>
          </nav>
          <FlashbangToggle />
        </div>
      </div>
    </header>
  );
}