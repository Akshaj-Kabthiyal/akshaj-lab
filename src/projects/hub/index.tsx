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
    <div className="space-y-12 sm:space-y-16">
      <section aria-labelledby="intro">
        <h1
          id="intro"
          className="!font-text text-[clamp(3rem,13.5vw,6rem)] font-bold leading-[0.95] tracking-[-0.04em]"
        >
          akshaj<span className="text-accent">-</span>lab
        </h1>
        <p className="mt-6 max-w-2xl font-serif text-2xl leading-snug sm:text-3xl">{profile.bio}</p>
        <p className="mt-3 text-muted">
          {profile.name} · {profile.location}
        </p>
      </section>

      {/* Hovering or focusing one door dims the others; touch users just tap. */}
      <ul className="grid gap-4 sm:grid-cols-3 sm:grid-rows-2 [&:has(a:hover)_li:not(:hover)]:opacity-50 [&:has(a:focus-visible)_li:not(:has(a:focus-visible))]:opacity-50">
        {rooms.map((r) => {
          const featured = !!r.large;
          return (
            <li
              key={r.href}
              className={`transition-opacity duration-200 ${featured ? "sm:col-span-2 sm:row-span-2" : ""}`}
            >
              <Door room={r} preview={previews[r.href]} featured={featured} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
