import { Kitchen } from "./Kitchen";
import "./simmer.css";

export function Craft() {
  return (
    <div className="simmer">
      <Kitchen
        title={
          <>
            <h1>The Cottage Kitchen</h1>
            <p>
              Pull up a stool by the fire. Drop up to five foods in the pot and see which real dish comes out, and how
              healthy it is. Every pot is cooked once and remembered, so the same foods always make the same dish.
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
