import Link from "next/link";
import { Badge } from "./Badge";
import { Timeline } from "./Timeline";
import { ContactActions } from "./RevealEmail";
import { interests, profile, timeline } from "./data";

const h2 = "font-display text-2xl font-bold sm:text-3xl";

export function About() {
  return (
    <article className="space-y-20 sm:space-y-24">
      <header className="relative">
        <Badge />
        <p lang="hi" className="text-2xl text-accent">नमस्ते</p>
        <h1 className="mt-2 text-[clamp(2.5rem,10vw,6rem)] font-extrabold leading-[0.95]">
          Akshaj<br />Kabthiyal
        </h1>
        <p className="mt-6 max-w-2xl text-2xl leading-snug sm:text-3xl">{profile.bio}</p>
        <p className="mt-3 text-muted">{profile.location}</p>
        <div className="mt-6">
          <ContactActions />
        </div>
      </header>

      <section aria-labelledby="timeline" className="space-y-6">
        <h2 id="timeline" className={h2}>Timeline</h2>
        <Timeline entries={timeline} />
      </section>

      <section aria-labelledby="experiments" className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="experiments" className={h2}>Experiments</h2>
          <p className="text-muted">Ideas being explored on this site.</p>
        </div>
        <ul className="border-t border-border">
          {interests.map((i) => (
            <li key={i.name} className="border-b border-border py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-display text-xl font-bold">
                  {i.href ? (
                    <Link href={i.href} className="underline decoration-accent decoration-2 underline-offset-8 hover:text-accent">
                      {i.name}
                    </Link>
                  ) : (
                    i.name
                  )}
                </h3>
                <p className="rounded-full border border-border px-3 py-0.5 text-base text-muted">{i.status}</p>
              </div>
              {i.line && <p className="mt-1 text-muted">{i.line}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="contact" className="space-y-6">
        <h2 id="contact" className={h2}>Contact</h2>
        <p className="text-muted">Best reached on LinkedIn.</p>
        <ContactActions />
      </section>
    </article>
  );
}