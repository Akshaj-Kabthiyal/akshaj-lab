export type Room = { href: string; label: string; blurb: string };

/** Single source of truth for top-level rooms; add a new project here. */
export const rooms: Room[] = [
  { href: "/about", label: "About", blurb: "Who I am and what I do." },
  { href: "/fog", label: "Fog", blurb: "A fog-of-war exploration experiment." },
  { href: "/craft", label: "Craft", blurb: "A recipe-discovery toy." },
];
