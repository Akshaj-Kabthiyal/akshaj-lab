import { Kitchen } from "./Kitchen";
import "./simmer.css";

export function Craft() {
  return (
    <div className="simmer">
      <Kitchen
        title={
          <>
            <h1>The Cottage Kitchen</h1>
            <p className="simmer-tagline">Drop food in the pot and see what dish comes out.</p>
          </>
        }
        intro={
          <p>
            Grab up to five foods off the shelves and drop them in the pot. The cottage cook works out which real dish
            they make, how it&apos;s cooked, and how healthy it is. The same foods always make the same dish, and every
            dish you find goes in your recipe book.
          </p>
        }
        credit={
          <p className="simmer-credit">
            Inspired by <a href="https://neal.fun/infinite-craft/">Infinite Craft</a> by Neal Agarwal (combine things,
            an AI decides, results are remembered) and the cooking pot in Breath of the Wild. No assets or code taken
            from either.
          </p>
        }
      />
    </div>
  );
}
