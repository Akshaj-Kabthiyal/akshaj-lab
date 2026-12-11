# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: professional contacts (colleagues, recruiters, peers) who land on the site and want to understand who Akshaj is within seconds. They may then explore the experiments.

Secondary (not confirmed as a goal): curious visitors who arrive via a shared link to one experiment.

## Product Purpose

akshaj-lab is Akshaj's personal site and playground, based in Bengaluru, India. One site, many rooms: a hub links to About, Fog and Simmer, and new projects are added over time as their own route and folder.

Success in the first months:
- A clear first impression: a visitor understands who Akshaj is within seconds.
- People play with the experiments and share them.
- The site is easy to extend: a new room is a new route plus a new folder, with no rewrites.

## Positioning

A lab of working ideas. Each experiment is a real interactive thing a visitor can use, not a case-study write-up of one.

## Operating Context

- Public site and public repository; deployed on Vercel (planned).
- Visitors arrive on phones and desktops. Mobile is a first-class target: touch interaction, no hover-only features.
- Content must stay reachable without the interactive pieces, via a plain fallback or list view.

## Capabilities and Constraints

Rooms:
- `/` hub with three doors: About, Fun (holds Fog and Simmer, and more toys later) and Work (work projects, empty for now). `/fog` and `/simmer` keep their own routes and are listed on `/fun`.
- `/about`: bio, timeline linked to a date ruler, contact. Work-related material is kept separate from this site, which is the fun side.
- `/fog`: planned real-world exploration map for Bengaluru that starts covered in fog and unlocks as Akshaj visits places. Personal first: visitors watch Akshaj's journey. Static placeholder today.
- `/simmer`: planned recipe-combination toy (drag ingredients into a pot). Static placeholder today. Hybrid recipes: a recipe database first, an AI fallback for unusual combos, every result cached. The on-page credit names the cooking pot in Breath of the Wild as its inspiration; neal.fun (Infinite Craft) is a general influence. Never copy anyone's assets or code.
- Other experiments named but not yet routed: neighbourhood ratings, city radius, moving economics.

Stack: Next.js (App Router), TypeScript, Tailwind. Planned: MapLibre for the map, Supabase for data, Anthropic API from server routes only. Ask before adding services or dependencies.

Privacy and content rules:
- No secrets, no location data, no personal unlock history in the repo.
- The fog map shows neighbourhood-level progress only, possibly delayed; never live location.
- Contact: LinkedIn plus one approved public email. The email must never appear as plain text or a literal `mailto:` in the served HTML; it is assembled in the browser on click.
- No phone number, home address or other email anywhere.
- Work history is job title, organisation and dates only. No employer customers, internal data, metrics or product details. Nothing about pay or employment status.
- Do not invent facts about Akshaj. Use a clearly marked TODO and ask.
- The About page no longer lists experiments; the hub is where the rooms live.

## Brand Commitments

- Name: akshaj-lab. Tagline in use: "One site, many rooms."
- Plain, light-on-"I/my" voice for About copy.
- `/simmer` credits the Breath of the Wild cooking pot as its inspiration (no assets or code taken).

## Evidence on Hand

- Timeline, bio and contact data in `src/projects/about/data.ts`.
- No testimonials, case studies, press or analytics. Do not fabricate any.

## Product Principles

1. A fast, honest first impression before any flourish.
2. Every experiment is a real, usable room, not a screenshot of one.
3. Interactions are enhancements: everything stays reachable without hover, motion or maps.
4. Privacy by default: coarse, delayed, public-safe data only.
5. Rooms stay separate: adding one never means rewriting another.

## Accessibility & Inclusion

Semantic HTML, full keyboard access, visible focus, respect `prefers-reduced-motion`, readable contrast, and a mobile-first layout.
