import { Badge } from "./Badge";
import { Timeline } from "./Timeline";
import { ContactActions } from "./RevealEmail";
import { profile, timeline } from "./data";

const h2 = "font-display text-2xl font-bold sm:text-3xl";

export function About() {
  return (
    <article className="space-y-20 sm:space-y-24">
      <header className="relative">
        <Badge />
        <p lang="hi" className="text-2xl text-accent">नमस्ते</p>
        <h1 className="!font-text mt-2 text-[clamp(3rem,13.5vw,6.5rem)] font-bold leading-[1.08] tracking-[-0.04em]">
          Akshaj<br />Kabthiyal
        </h1>
        <p className="mt-6 max-w-2xl font-serif text-2xl leading-snug sm:text-3xl">{profile.bio}</p>
        <p className="mt-3 text-muted">{profile.location}</p>
        <div className="mt-6">
          <ContactActions />
        </div>
      </header>

      <section aria-labelledby="timeline" className="space-y-6">
        <h2 id="timeline" className={h2}>Timeline</h2>
        <Timeline entries={timeline} />
      </section>

      <section aria-labelledby="contact" className="space-y-6">
        <h2 id="contact" className={h2}>Contact</h2>
        <p className="text-muted">Best reached on LinkedIn.</p>
        <ContactActions />
      </section>
    </article>
  );
}