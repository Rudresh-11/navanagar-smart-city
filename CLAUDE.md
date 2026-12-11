# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A single-page marketing site for a concept smart-city district (Vite + React 19 + TypeScript, no router, no backend). A scroll-scrubbed film flies from the skyline into a tower apartment, then the visitor explores towers/floors/homes, city systems, the masterplan, and a visit form. All media (film, photos, icons, logo) was generated with Higgsfield AI. Plans, prices and availability are illustrative.

`design-brief.md` holds the locked design decisions (palette, type, journey, CTA styles); follow it when changing visuals.

## Commands

```bash
npm install
npm run dev       # Vite dev server
npm run build     # outputs dist/
npm run preview   # serve the built dist/
npx tsc           # type-check only (tsconfig has noEmit); there is no separate lint or test setup
```

CI (`.github/workflows/pages.yml`) runs `npm ci && npm run build` on every push to `main` and publishes `dist/` to the `gh-pages` branch. It uses `package-lock.json`, so keep that lockfile in sync (an untracked `pnpm-lock.yaml` may exist locally; CI ignores it). `import-site.yml` is a one-time bootstrap job that unpacked the original site bundle; it is not part of normal development.

## Architecture

- `src/App.tsx` composes the page in order: `SiteNav`, `ScrollScrub` (hero), `PropertyExplorer`, `CitySystems`, `Masterplan`, `VisitForm`, `SiteFooter`. The only cross-section state is the selected unit code: "Book" in the explorer calls `book(code)`, which sets it and scrolls to `#visit`, pre-filling the form.
- **Scroll-scrub hero** (`src/components/scroll-scrub/`): a generic, data-driven component. Each scene is an MP4 whose `currentTime` is driven by scroll position; scenes get `scroll` (viewport heights) and optional `linger`. Desktop and mobile (`max-width: 860px` / coarse pointer) use separate clips and posters, and a scene with `mobileClip` must also set `mobilePoster` (the component throws otherwise). Posters must be the exact first frame of their clip. Reduced motion is respected.
- **Scene data** lives in `src/scroll-scrub-scenes.ts` (keep the array a module constant). Scenes 1-4 are consecutive cuts of one take; scenes 5-7 come from a second generated take that starts on scene 4's last frame. Seams must stay frame-adjacent.
- **Data model**: `src/site-data.ts` generates units deterministically (no fetching): 3 towers, 4 plan types per floor, price from area × floor/tower rate, status from a seeded hash. Unit codes look like `B-1203`. `src/explorer-data.ts` adds 2/3 BHK floor plans (room rects in metres, hotspots, photos, walk order), floor character by height, and amenities.
- **Property Explorer** (`src/components/site/explorer/property-explorer.tsx`): one component with four views (`building` → `floor` → `home`, plus `amenities`). Building/floor views are hand-built SVG; the home view uses a camera box that zooms to the selected room. `residence-picker.tsx` is the older picker it replaced and is not used by `App`.
- **Visit form** only validates client-side; the static Pages build sends nothing anywhere.

## Conventions

- Import from `src` via the `@/` alias (configured in both `vite.config.ts` and `tsconfig.json`).
- Vite `base` is `"./"` so the site works under `/<repo>/` on GitHub Pages; reference static files with relative paths like `assets/world/scene-01.mp4` (no leading slash).
- Static media lives in `public/assets/` (`world/` film clips + posters, `rooms/`, `img/`, `icons/`, `brand/`).
- CSS is plain global stylesheets (`src/site.css`, plus per-component `.css`) with BEM-style class names prefixed `nv-` (explorer uses `nv-x__…`).
- `tools/cut_walk.py` (OpenCV + ffmpeg) cuts the generated walkthrough take into scenes 5-7 and encodes desktop (1080p) and mobile (720p) variants: `python3 -I tools/cut_walk.py <walk1.mp4> <out_dir>`. Keep the desktop/mobile clip budgets from the design brief in mind (≤ 32 MiB / ≤ 16 MiB total).
