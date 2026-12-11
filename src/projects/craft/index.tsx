import { PlaceholderNote } from "@/components/PlaceholderNote";

export function Craft() {
  return (
    <article className="space-y-4">
      <h1 className="text-3xl font-bold">Craft</h1>
      <p className="text-muted">
        A recipe-discovery toy: combine ingredients and see what comes out. Inspired by neal.fun.
      </p>
      <PlaceholderNote>Coming soon. This is a static placeholder.</PlaceholderNote>
    </article>
  );
}
