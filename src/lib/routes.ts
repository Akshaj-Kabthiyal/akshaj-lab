export type Room = { href: string; label: string; blurb: string; status?: "Live" | "Soon" };

/** Single source of truth for top-level rooms; add a new project here. */
export const rooms: Room[] = [
  { href: "/about", label: "About", blurb: "Who I am and what I do.", status: "Live" },
  { href: "/fog", label: "Fog", blurb: "A fog-of-war exploration experiment.", status: "Soon" },
  { href: "/craft", label: "Craft", blurb: "A recipe-discovery toy.", status: "Soon" },
];
