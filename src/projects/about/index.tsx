import Link from "next/link";
import { contact, interests, profile, timeline } from "./data";
import { RevealEmail } from "./RevealEmail";

export function About() {
  return (
    <article className="space-y-10">
      <header>
        <h1 className="text-3xl font-bold">{profile.name}</h1>
        <p className="mt-1 text-muted">{profile.location}</p>
        <p className="mt-4">{profile.bio}</p>
      </header>

      <section aria-labelledby="timeline">
        <h2 id="timeline" className="text-xl font-semibold">Timeline</h2>
        <ol className="mt-4 space-y-4 border-l border-border pl-4">
          {timeline.map((e) => (
            <li key={`${e.title}-${e.start}`}>
              <p className="font-medium">{e.title}</p>
              <p className="text-sm text-muted">
                {e.org} · <span className="whitespace-nowrap">{e.start} – {e.end}</span>
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="likes">
        <h2 id="likes" className="text-xl font-semibold">What I like doing</h2>
        <p className="mt-1 text-sm text-muted">The experiments on this site.</p>
        <ul className="mt-4 space-y-4">
          {interests.map((i) => (
            <li key={i.name}>
              <p className="font-medium">
                {i.href ? (
                  <Link href={i.href} className="text-accent underline underline-offset-4">
                    {i.name}
                  </Link>
                ) : (
                  i.name
                )}
              </p>
              <p className="text-sm text-muted">{i.line}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="contact">
        <h2 id="contact" className="text-xl font-semibold">Contact</h2>
        <ul className="mt-4 space-y-3">
          <li>
            LinkedIn:{" "}
            <a
              href={contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline underline-offset-4"
            >
              akshaj-kabthiyal
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            Email: <RevealEmail />
          </li>
        </ul>
      </section>
    </article>
  );
}