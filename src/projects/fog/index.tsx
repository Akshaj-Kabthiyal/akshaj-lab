import { PlaceholderNote } from "@/components/PlaceholderNote";

export function Fog() {
  return (
    <article className="space-y-4">
      <h1 className="text-3xl font-bold">Fog</h1>
      <p className="text-muted">
        A fog-of-war exploration experiment: a map that starts covered, and clears as places get explored.
      </p>
      <PlaceholderNote>Coming soon. This is a static placeholder.</PlaceholderNote>
    </article>
  );
}
