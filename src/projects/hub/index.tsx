import { Door } from "./Door";
import { rooms } from "@/lib/routes";
import { profile } from "@/lib/profile";

const previews: Record<string, "ruler" | "fun" | "lines"> = {
  "/about": "ruler",
  "/fun": "fun",
  "/work": "lines",
};

export function Hub() {
  return (
    <div className="-my-4 flex h-[calc(100svh-12rem)] min-h-[28rem] flex-col gap-[clamp(0.75rem,3vh,3rem)] sm:my-0 sm:h-[calc(100svh-14rem)]">
      <section aria-labelledby="intro">
        <h1
          id="intro"
          className="!font-text text-[clamp(2.5rem,min(13.5vw,9vh),6rem)] font-bold leading-[0.95] tracking-[-0.04em]"
        >
          akshaj<span className="text-accent">-</span>lab
        </h1>
        <p className="mt-[clamp(0.75rem,2.5vh,1.5rem)] max-w-2xl font-serif text-[clamp(1.125rem,3.3vh,1.875rem)] leading-snug">{profile.bio}</p>
        <p className="mt-[1vh] text-sm text-muted sm:text-base">
          {profile.name} · {profile.location}
        </p>
      </section>

      {/* Hovering or focusing one door dims the others; touch users just tap. */}
      <ul className="grid min-h-0 flex-1 grid-rows-3 gap-3 sm:grid-cols-3 sm:grid-rows-2 sm:gap-4 [&:has(a:hover)_li:not(:hover)]:opacity-50 [&:has(a:focus-visible)_li:not(:has(a:focus-visible))]:opacity-50">
        {rooms.map((r) => {
          const featured = !!r.large;
          return (
            <li
              key={r.href}
              className={`min-h-0 transition-opacity duration-200 ${featured ? "sm:col-span-2 sm:row-span-2" : ""}`}
            >
              <Door room={r} preview={previews[r.href]} featured={featured} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
