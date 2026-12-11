import type { ReactNode } from "react";
import { INGREDIENT_BY_ID } from "../ingredients";

/*
 * Hand-drawn pantry art. One style for every food so the set reads as a
 * family: a 3px round warm-ink outline, flat fills, a darker underside
 * (the `shade`) and one soft highlight (the `shine`). No gradients, to match
 * the flat look of the Hearth scene. Drawn on a 64x64 grid.
 */

const INK = "#3b2a22";
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const SHINE = { fill: "#fff", opacity: 0.55 } as const;

const ART: Record<string, ReactNode> = {
  tomato: (
    <>
      <path d="M32 14 C48 12 58 24 56 38 C54 52 42 58 32 58 C22 58 10 52 8 38 C6 24 16 12 32 14Z" fill="#d9482f" {...line} />
      <path d="M12 42 C16 54 26 57 32 57 C40 57 50 53 54 42 C46 49 18 49 12 42Z" fill="#a9341f" />
      <path d="M32 14 L25 20 L18 17 L26 12 L24 6 L32 10 L40 6 L38 12 L46 17 L39 20Z" fill="#6f9440" {...line} />
      <ellipse cx="19" cy="30" rx="4.5" ry="7" transform="rotate(25 19 30)" {...SHINE} />
    </>
  ),
  onion: (
    <>
      <path d="M32 6 C34 16 54 22 54 38 C54 52 44 58 32 58 C20 58 10 52 10 38 C10 22 30 16 32 6Z" fill="#d9a3b3" {...line} />
      <path d="M12 44 C16 56 26 58 32 58 C40 58 50 54 52 44 C44 52 20 52 12 44Z" fill="#b97f93" />
      <path d="M32 18 C26 28 24 44 28 56 M32 18 C38 28 40 44 36 56" fill="none" stroke="#b97f93" strokeWidth="2" strokeLinecap="round" />
      <path d="M32 6 L28 2 M32 6 L36 2" fill="none" {...line} />
      <ellipse cx="19" cy="36" rx="3.5" ry="7" transform="rotate(12 19 36)" {...SHINE} />
    </>
  ),
  garlic: (
    <>
      <path d="M32 6 C34 14 52 20 52 38 C52 52 42 58 32 58 C22 58 12 52 12 38 C12 20 30 14 32 6Z" fill="#f3e8d0" {...line} />
      <path d="M14 44 C18 56 26 58 32 58 C40 58 48 55 50 44 C42 52 22 52 14 44Z" fill="#d8c8a6" />
      <path d="M32 16 C24 28 24 46 30 57 M32 16 C40 28 40 46 34 57" fill="none" stroke="#d8c8a6" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="20" cy="34" rx="3" ry="7" transform="rotate(14 20 34)" {...SHINE} />
    </>
  ),
  spinach: (
    <>
      <path d="M32 58 C30 46 8 40 10 22 C12 10 26 6 32 6 C38 6 52 10 54 22 C56 40 34 46 32 58Z" fill="#4f8a43" {...line} />
      <path d="M32 58 C30 44 36 36 54 22 C56 40 34 46 32 58Z" fill="#3b6e33" />
      <path d="M32 56 V16 M32 40 L20 30 M32 30 L44 22 M32 46 L42 38" fill="none" stroke="#a9d08c" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="19" cy="22" rx="3" ry="6" transform="rotate(35 19 22)" {...SHINE} />
    </>
  ),
  potato: (
    <>
      <path d="M12 30 C12 16 30 10 44 16 C56 21 58 38 50 48 C42 58 22 58 14 48 C10 42 12 36 12 30Z" fill="#c99a5b" {...line} />
      <path d="M14 46 C22 57 42 58 50 48 C56 41 56 36 56 33 C50 46 28 52 14 46Z" fill="#a67a40" />
      <circle cx="30" cy="30" r="2.2" fill="#8a6230" />
      <circle cx="42" cy="38" r="2.2" fill="#8a6230" />
      <circle cx="24" cy="42" r="1.8" fill="#8a6230" />
      <ellipse cx="22" cy="24" rx="5" ry="3" transform="rotate(-25 22 24)" {...SHINE} />
    </>
  ),
  carrot: (
    <>
      <path d="M44 20 L18 54 C16 58 12 58 12 54 C12 50 14 28 34 12Z" fill="#ee8a2c" transform="rotate(8 32 32)" {...line} />
      <path d="M40 22 L20 52 C18 56 14 58 12 54 L30 40Z" fill="#c96d18" transform="rotate(8 32 32)" />
      <path d="M26 24 L32 28 M24 34 L30 38 M20 42 L26 45" fill="none" stroke="#c96d18" strokeWidth="2" strokeLinecap="round" />
      <path d="M40 16 C36 8 40 4 44 4 C44 8 48 10 44 18 M46 18 C50 12 56 12 58 14 C54 16 52 20 48 22" fill="#5f9a3c" {...line} />
    </>
  ),
  rice: (
    <>
      <path d="M12 34 C12 22 22 14 32 14 C42 14 52 22 52 34Z" fill="#fbf6e8" {...line} />
      <path d="M8 34 H56 C56 48 46 56 32 56 C18 56 8 48 8 34Z" fill="#c9553c" {...line} />
      <path d="M12 46 C20 54 44 54 52 46 C48 54 40 56 32 56 C24 56 16 54 12 46Z" fill="#9c3a26" />
      <path d="M20 26 L24 22 M30 24 L34 20 M38 28 L42 25 M26 30 L30 28" fill="none" stroke="#d8cfb4" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="22" cy="42" rx="5" ry="2" {...SHINE} />
    </>
  ),
  flour: (
    <>
      <path d="M18 18 C14 28 10 40 12 52 C12 57 18 58 32 58 C46 58 52 57 52 52 C54 40 50 28 46 18Z" fill="#e6d3a3" {...line} />
      <path d="M12 50 C14 57 24 58 32 58 C42 58 50 57 52 50 C44 54 20 54 12 50Z" fill="#c4ad78" />
      <path d="M18 18 C22 12 26 14 32 12 C38 14 42 12 46 18 C40 22 24 22 18 18Z" fill="#e6d3a3" {...line} />
      <path d="M32 46 V30 M32 36 L26 32 M32 36 L38 32 M32 42 L26 38 M32 42 L38 38" fill="none" stroke="#a88f55" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="18" cy="38" rx="2.4" ry="6" {...SHINE} />
    </>
  ),
  pasta: (
    <>
      <path d="M32 10 C50 10 58 24 54 38 C50 52 36 58 24 56 C10 54 6 40 10 28 C14 16 22 10 32 10Z" fill="#f0cf6a" {...line} />
      <path d="M12 42 C16 54 30 58 40 56 C50 52 56 44 54 38 C48 50 26 52 12 42Z" fill="#cfa83c" />
      <path d="M32 20 C44 20 46 34 36 36 C28 38 22 30 28 26 C32 24 36 28 33 31" fill="none" stroke="#b58b24" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M18 36 C20 46 32 48 40 44" fill="none" stroke="#b58b24" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="19" cy="24" rx="4" ry="2.6" transform="rotate(-35 19 24)" {...SHINE} />
    </>
  ),
  egg: (
    <>
      <path d="M32 6 C46 6 54 28 54 38 C54 51 44 58 32 58 C20 58 10 51 10 38 C10 28 18 6 32 6Z" fill="#f7ecd6" {...line} />
      <path d="M12 42 C14 54 22 58 32 58 C42 58 50 54 52 42 C44 50 20 50 12 42Z" fill="#dcc9a2" />
      <ellipse cx="22" cy="26" rx="4.5" ry="8" transform="rotate(20 22 26)" {...SHINE} />
    </>
  ),
  chicken: (
    <>
      <path d="M38 8 C54 8 58 26 46 36 C40 41 34 40 30 38 L18 50 C22 52 22 56 18 58 C14 58 12 56 12 52 C8 52 6 48 8 44 C10 42 12 42 14 42 L24 32 C22 26 24 16 30 12 C33 9 35 8 38 8Z" fill="#c98547" {...line} />
      <path d="M46 36 C40 41 34 40 30 38 C32 30 42 20 52 18 C54 26 52 31 46 36Z" fill="#a4652f" />
      <ellipse cx="34" cy="16" rx="4" ry="2.6" transform="rotate(-35 34 16)" {...SHINE} />
    </>
  ),
  fish: (
    <>
      <path d="M8 32 C16 16 34 14 44 24 L56 14 C58 24 58 40 56 50 L44 40 C34 50 16 48 8 32Z" fill="#6fa3c7" {...line} />
      <path d="M10 36 C18 48 34 48 44 40 L56 50 C57 44 58 38 58 34 C46 42 24 44 10 36Z" fill="#4c7fa3" />
      <circle cx="19" cy="30" r="3.2" fill="#fff" {...line} strokeWidth="2" />
      <circle cx="19" cy="30" r="1.2" fill={INK} />
      <path d="M30 24 C32 30 32 36 30 42" fill="none" stroke="#4c7fa3" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="26" cy="22" rx="5" ry="2" transform="rotate(10 26 22)" {...SHINE} />
    </>
  ),
  lentils: (
    <>
      <path d="M8 36 C8 24 18 16 32 16 C46 16 56 24 56 36 C56 48 46 54 32 54 C18 54 8 48 8 36Z" fill="#c2763c" {...line} />
      <path d="M10 42 C14 52 24 54 32 54 C42 54 52 50 54 42 C44 48 20 48 10 42Z" fill="#9c5a28" />
      {[
        [20, 30], [30, 26], [40, 30], [26, 38], [36, 38], [46, 38], [18, 40],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="4.4" ry="3" transform={`rotate(${i * 37} ${x} ${y})`} fill="#e49a52" stroke="#8a4d22" strokeWidth="1.6" />
      ))}
    </>
  ),
  paneer: (
    <>
      <path d="M8 30 L24 22 L44 28 L28 38Z" fill="#fbf3dc" {...line} />
      <path d="M8 30 L28 38 V56 L8 46Z" fill="#e9dcb8" {...line} />
      <path d="M28 38 L44 28 V46 L28 56Z" fill="#d6c79c" {...line} />
      <path d="M36 12 L52 6 L58 14 L42 20Z" fill="#fbf3dc" {...line} />
      <path d="M42 20 L58 14 V26 L42 32Z" fill="#d6c79c" {...line} />
      <ellipse cx="22" cy="29" rx="5" ry="1.8" transform="rotate(-18 22 29)" {...SHINE} />
    </>
  ),
  milk: (
    <>
      <path d="M14 14 H50 L46 54 C46 57 44 58 42 58 H22 C20 58 18 57 18 54Z" fill="#eaf4fb" {...line} />
      <path d="M17 34 H47 L46 54 C46 57 44 58 42 58 H22 C20 58 18 57 18 54Z" fill="#fbfdff" />
      <path d="M15 28 C22 24 28 32 34 28 C40 24 46 30 49 27 L47 34 H17Z" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M44 38 L43 52" stroke="#c7dcea" strokeWidth="3" strokeLinecap="round" />
      <path d="M14 14 H50" {...line} />
      <ellipse cx="22" cy="22" rx="2" ry="5" {...SHINE} />
    </>
  ),
  butter: (
    <>
      <path d="M6 28 L20 18 H58 L44 28Z" fill="#fbe99a" {...line} />
      <path d="M6 28 H44 V48 H6Z" fill="#f3d054" {...line} />
      <path d="M44 28 L58 18 V38 L44 48Z" fill="#d9ae30" {...line} />
      <path d="M10 44 H40" stroke="#d9ae30" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M30 20 L36 14 L46 14 L40 20" fill="#fff6c8" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="16" cy="34" rx="5" ry="2" {...SHINE} />
    </>
  ),
  banana: (
    <>
      <path d="M12 16 C14 12 18 12 20 16 C22 40 38 50 56 44 C56 52 46 58 34 56 C18 52 8 38 12 16Z" fill="#f2cf47" {...line} />
      <path d="M22 28 C26 44 38 52 56 44 C54 52 46 58 34 56 C26 54 22 44 22 28Z" fill="#d1a82a" />
      <path d="M12 16 C12 10 16 8 20 10 L20 16" fill="#7a5a2a" {...line} />
      <path d="M17 24 C18 34 22 40 27 44" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.55" />
    </>
  ),
  lemon: (
    <>
      <path d="M6 32 C6 32 10 28 14 24 C20 16 40 14 50 24 L58 32 L50 40 C40 50 20 48 14 40 C10 36 6 32 6 32Z" fill="#f6dc3c" {...line} />
      <path d="M12 38 C20 50 40 50 50 40 L58 32 C56 44 44 54 30 54 C20 54 14 46 12 38Z" fill="#d4b624" />
      <path d="M44 14 C48 10 54 10 54 16 C50 18 46 18 44 14Z" fill="#5f9a3c" {...line} strokeWidth="2.4" />
      <ellipse cx="24" cy="24" rx="6" ry="2.6" transform="rotate(-18 24 24)" {...SHINE} />
    </>
  ),
  chili: (
    <>
      <path d="M14 18 C26 14 40 20 48 34 C54 44 56 52 56 56 C46 56 34 50 26 40 C18 32 12 26 14 18Z" fill="#d9302a" {...line} />
      <path d="M26 40 C34 50 46 56 56 56 C56 52 54 46 50 38 C44 46 34 46 26 40Z" fill="#a8201c" />
      <path d="M14 18 C10 14 10 8 14 6 C16 10 20 12 22 16 C20 18 16 20 14 18Z" fill="#5f9a3c" {...line} />
      <path d="M22 24 C28 24 34 28 38 34" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.55" />
    </>
  ),
  chocolate: (
    <>
      <path d="M10 10 H46 L54 18 V54 H18 L10 46Z" fill="#7a4a35" {...line} />
      <path d="M10 46 L18 54 H54 V46 L46 38 H10Z" fill="#5c3626" />
      <path d="M10 10 H46 L54 18 M10 24 H44 M10 38 H42 M24 10 V46 M36 10 V46" fill="none" stroke="#5c3626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 38 L54 38 M46 10 V38" fill="none" stroke="#5c3626" strokeWidth="2.2" />
      <rect x="13" y="13" width="8" height="5" rx="2" {...SHINE} />
    </>
  ),
};

type Props = {
  id: string;
  /** Pixel width and height. Omit to let CSS size it (`width: 100%`). */
  size?: number;
  /** Position when nested inside another <svg> (the pot). */
  x?: number;
  y?: number;
  className?: string;
};

/** A pantry food. Decorative: the label always lives on the surrounding control. */
export function FoodArt({ id, size, x, y, className }: Props) {
  const art = ART[id];
  if (!art) {
    const emoji = INGREDIENT_BY_ID.get(id)?.emoji;
    if (!emoji) return null;
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} x={x} y={y} className={className} aria-hidden>
        <text x="32" y="34" textAnchor="middle" dominantBaseline="middle" fontSize="44">
          {emoji}
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} x={x} y={y} className={className} aria-hidden overflow="visible">
      {art}
    </svg>
  );
}

export const HAS_ART = (id: string) => id in ART;
