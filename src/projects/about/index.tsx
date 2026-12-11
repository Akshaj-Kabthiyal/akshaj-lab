import Link from "next/link";
import { Badge } from "./Badge";
import { DateRuler } from "./DateRuler";
import { EmailActions } from "./RevealEmail";
import { interests, profile, timeline } from "./data";

const h2 = "font-display text-2xl font-bold sm:text-3xl";

export function About() {
  return (
    <article className="space-y-20 sm:space-y-24">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p lang="hi" className="text-2xl text-accent">नमस्ते</p>
          <h1 className="mt-2 text-[clamp(2.5rem,10vw,6rem)] font-extrabold leading-[0.95]">
            Akshaj<br />Kabthiyal
          </h1>
          <p className="mt-6 max-w-2xl text-2xl leading-snug sm:text-3xl">{profile.bio}</p>
          <p className="mt-3 text-muted">{profile.location}</p>
        </div>
        <Badge />
      </header>

      <section aria-labelledby="timeline" className="space-y-8">
        <h2 id="timeline" className={h2}>Timeline</h2>
        <DateRuler entries={timeline} />
        <ol className="border-t border-border">
          {timeline.map((e, i) => (
            <li
              key={`${e.title}-${e.range}`}
              className={`grid gap-1 border-b border-border px-3 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6 ${
                i === 0 ? "bg-foreground text-background" : ""
              }`}
            >
              <p className={`font-display text-xs font-semibold ${i === 0 ? "" : "text-muted"}`}>{e.range}</p>
              <div>
                <p className="font-display text-lg font-bold">{e.title}</p>
                <p className={i === 0 ? "text-background/80" : "text-muted"}>{e.org}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="experiments" className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="experiments" className={h2}>Experiments</h2>
          <p className="text-muted">Ideas being explored on this site.</p>
        </div>
        <ul className="border-t border-border">
          {interests.map((i) => (
            <li key={i.name} className="border-b border-border py-5">
              <h3 className="font-display text-xl font-bold">
                {i.href ? (
                  <Link href={i.href} className="underline decoration-accent decoration-2 underline-offset-8 hover:text-accent">
                    {i.name}
                  </Link>
                ) : (
                  i.name
                )}
              </h3>
              {i.line && <p className="mt-1 text-muted">{i.line}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="contact" className="space-y-6">
        <h2 id="contact" className={h2}>Contact</h2>
        <div className="flex flex-wrap items-center gap-3">
          <EmailActions />
        </div>
      </section>
    </article>
  );
}