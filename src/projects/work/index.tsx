import { PlaceholderNote } from "@/components/PlaceholderNote";

export function Work() {
  return (
    <article className="space-y-6">
      <h1 className="text-[clamp(2.5rem,10vw,5rem)]">Work</h1>
      <p className="max-w-xl font-serif text-2xl leading-snug sm:text-3xl">
        Work projects, kept separate from the fun stuff.
      </p>
      <PlaceholderNote>Nothing here yet. Work-related projects will be listed here later.</PlaceholderNote>
    </article>
  );
}
