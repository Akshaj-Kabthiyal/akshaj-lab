import { PlaceholderNote } from "@/components/PlaceholderNote";

export function About() {
  return (
    <article className="space-y-10">
      <header>
        <h1 className="text-3xl font-bold">About</h1>
        <p className="mt-2 text-muted">Akshaj, based in Bangalore, India.</p>
      </header>

      <section aria-labelledby="timeline">
        <h2 id="timeline" className="text-xl font-semibold">Timeline</h2>
        <PlaceholderNote>
          Placeholder: timeline entries (dates, roles, education) to be provided by Akshaj.
        </PlaceholderNote>
        <ol className="mt-3 space-y-2">
          <li>[Year]: [Placeholder event]</li>
          <li>[Year]: [Placeholder event]</li>
        </ol>
      </section>

      <section aria-labelledby="likes">
        <h2 id="likes" className="text-xl font-semibold">What I like doing</h2>
        <PlaceholderNote>Placeholder: interests to be provided by Akshaj.</PlaceholderNote>
      </section>

      <section aria-labelledby="contact">
        <h2 id="contact" className="text-xl font-semibold">Contact</h2>
        <PlaceholderNote>
          Placeholder: contact details will come from config Akshaj provides.
        </PlaceholderNote>
      </section>
    </article>
  );
}
