import { Kitchen } from "./Kitchen";
import { PowderDefs } from "./Kolam";
import "./simmer.css";

export function Craft() {
  return (
    <div className="simmer">
      <PowderDefs />
      <Kitchen
        title={
          <>
            <h1>Simmer</h1>
            <p>
              Put up to five foods in the pot and see which real dish comes out, and how healthy it is. Every pot is
              cooked once and remembered, so the same foods always make the same dish.
            </p>
            <p className="simmer-credit">
              Mechanics borrowed from{" "}
              <a href="https://neal.fun/infinite-craft/">Infinite Craft</a> by Neal Agarwal (drag things together, an AI
              decides, results are cached) and the cooking pot in The Legend of Zelda: Breath of the Wild. No assets or
              code taken from either.
            </p>
          </>
        }
      />
    </div>
  );
}
