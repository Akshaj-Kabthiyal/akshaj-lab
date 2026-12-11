import { PlaceholderNote } from "@/components/PlaceholderNote";

export function Serious() {
  return (
    <article className="space-y-6">
      <h1 className="text-[clamp(2.5rem,10vw,5rem)]">Serious</h1>
      <p className="max-w-xl font-serif text-2xl leading-snug sm:text-3xl">
        Work and the grown-up stuff.
      </p>
      <PlaceholderNote>Nothing here yet. Work-related projects will be listed here later.</PlaceholderNote>
    </article>
  );
}
