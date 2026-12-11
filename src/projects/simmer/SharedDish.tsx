import Link from "next/link";
import { DishCard } from "./DishCard";
import type { Dish } from "./types";
import "./simmer.css";

/** A dish someone shared: the recipe card and a way into the kitchen. */
export function SharedDish({ dish }: { dish: Dish }) {
  return (
    <div className="simmer simmer-shared">
      <p className="simmer-tagline">Cooked in Simmer</p>
      <DishCard dish={dish} firstDiscovery={false} shared />
      <Link href="/simmer" className="simmer-cook simmer-cta">
        Cook your own
      </Link>
    </div>
  );
}
