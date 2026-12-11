export type Room = {
  href: string;
  label: string;
  blurb: string;
  status?: "Live" | "Building" | "Soon";
  /** The biggest door on the hub. */
  large?: boolean;
  /** Optional illustrated card background on the Fun page. */
  art?: "simmer";
};

/** Top-level doors: hub and nav. Add a new section here. */
export const rooms: Room[] = [
  { href: "/about", label: "About", blurb: "Who I am and what I do.", status: "Live", large: true },
  { href: "/fun", label: "Fun", blurb: "Games, maps and toys I'm playing with.", status: "Building" },
  { href: "/work", label: "Work", blurb: "Work projects, kept separate from the fun stuff.", status: "Soon" },
];

/** What lives inside the Fun section. Add a new toy here. */
export const funRooms: Room[] = [
  { href: "/fog", label: "Fog", blurb: "A fog-of-war exploration experiment.", status: "Soon" },
  { href: "/simmer", label: "Simmer", blurb: "A recipe-discovery toy.", status: "Live", art: "simmer" },
];

/** Sub-routes that belong to a top-level door, so the nav keeps it highlighted. */
export const children: Record<string, string[]> = {
  "/fun": funRooms.map((r) => r.href),
};
