# akshaj-lab

Personal site and playground for **Akshaj**, based in Bangalore, India. One site, many rooms. New projects get added over time as their own routes. This file is the standing context for any AI agent working in this repo. Read it before making changes.

## What this is

A public portfolio that doubles as a lab. Three things to start:

1. **Fog of war (`/fog`)**: a real-world exploration map. The map starts covered in fog. Akshaj picks a place in Bangalore, goes there, completes an event or quest, and that area unlocks. Later it grows into a global fog-of-war world map.
2. **Simmer (`/simmer`)**: a cooking-pot interactive toy in the spirit of neal.fun. Drag (mouse) or tap (touch) foods into a pot, and it returns a real dish based on what was combined. The on-page credit names the cooking pot in Breath of the Wild as its inspiration (no assets or code taken); neal.fun / Infinite Craft is a general influence on the combine-and-discover idea.
3. **Portfolio / about (`/about`)**: Akshaj's timeline, what he likes doing, and how to contact him.

The home page (`/`) is a small hub linking to these. More projects will follow, so structure everything so a new project is a new route plus a new folder, with no rewrites.

## Decisions already made

- Fog map is **personal first**: it shows Akshaj's own journey, and visitors watch. Multi-user play is a possible later feature, not a current goal.
- Simmer recipes are **hybrid**: match a recipe database first, fall back to an AI model for unusual combos, and **cache every result** so a repeated combo costs nothing.
- Must be **scalable**: clean boundaries between projects, typed data models, nothing hardcoded to Bangalore.

## Tech stack (proposed, to be confirmed)

Treat these as the default unless Akshaj says otherwise. Do not add major dependencies without asking.

- Next.js (App Router) + TypeScript + Tailwind CSS, deployed on Vercel
- MapLibre GL for the fog map, with OpenStreetMap-based tiles
- Supabase (Postgres) for unlock history, cached recipes and region data
- Anthropic API, called only from server routes, for the Simmer AI fallback

## Architecture rules

- **Regions are hierarchical:** world, country, city, neighborhood. Bangalore is the first city with neighborhood-level detail. Model regions as data (id, parent id, name, geometry, status), never as hardcoded Bangalore constants.
- **One folder per project** (for example `src/app/fog`, `src/app/simmer`, with shared UI in `src/components`). Projects must not import from each other; shared code goes in `src/lib` or `src/components`.
- **Simmer combos are deterministic and cached.** Normalize ingredient input (lowercase, sorted) so "a + b" and "b + a" hit the same cache entry.
- **Server only for secrets.** AI and database-admin calls happen in route handlers or server actions, never in client code.
- Rate-limit the AI endpoint and cap input length.

## Privacy rules (the repo is public)

- **Never commit secrets.** Keys live in `.env.local` and Vercel environment settings. Keep `.env.example` up to date with variable names only.
- **Never commit location data**: no raw GPS traces, coordinates of home, workplace or frequent places, and no personal unlock history in the repo. That data lives in the database.
- The fog map exposes **neighborhood-level** progress only, and unlocks may be published with a delay. Never show live location.
- Do not put Akshaj's phone number, home address or private email in code or content. Contact details come from config he explicitly provides.

## Working agreements

- Match the existing code style and keep changes small and focused. Explain non-obvious decisions in the commit message or a short comment.
- The site must work on **mobile** (touch drag for the fog reveal, no hover-only interactions).
- Content must stay reachable without the fancy interactions: the fog map and Simmer toy get a plain fallback or list view, so a recruiter can find Akshaj's work in seconds.
- Accessibility basics: semantic HTML, keyboard access, respect `prefers-reduced-motion`.
- Ask before adding paid services, new third-party APIs or large dependencies.
- Don't invent facts about Akshaj (job history, education, dates) for the portfolio. Use placeholders and ask.

## Commands

```
npm install       # install dependencies
npm run dev       # local dev server (http://localhost:3000)
npm run build     # production build
npm run start     # serve the production build
npm run lint      # ESLint
npx tsc --noEmit  # type check
```

Project layout: route files in `src/app/` stay thin and render one entry component from `src/projects/<name>/` (`about`, `fog`, `simmer`, plus `hub` for `/`). Projects never import each other. Shared code lives in `src/components` and `src/lib` (`src/lib/routes.ts` lists the rooms shown in the hub and nav).

## Current status

Hub, `/about`, `/fun`, `/work` and `/simmer` (Supabase-cached dishes, AI fallback, shareable dish pages) are built; `/fog` is still a placeholder. Next: the `/fog` MVP.