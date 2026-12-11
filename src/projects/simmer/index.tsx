import { Kitchen } from "./Kitchen";
import "./simmer.css";

export function Simmer() {
  return (
    <div className="simmer">
      <Kitchen
        title={
          <>
            <h1>Simmer</h1>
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
            Inspired by the cooking pot in Breath of the Wild: toss in what you&apos;ve got and see what comes out. No
            assets or code taken from the game.
          </p>
        }
      />
    </div>
  );
}
