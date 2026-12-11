# Dreamland Developers

A one-page website for a concept smart city district: a scroll-driven film flies from the skyline into a tower apartment, then visitors pick a tower, floor and home, explore the city systems and masterplan, and fill in a visit form.

All visuals (film, photos, icons, logo) were generated with Higgsfield AI.

## Upgrade (Dec 2026)

- **Hero walkthrough extended.** Scenes 1-4 (district to window to living room) are untouched. Scenes 5-6 are one generated take (Higgsfield MAGI-2, 10 s, 1080p) that starts on scene 4's last frame and walks into the main bedroom. Scene 7 eases into the Explorer. The cut script is `tools/cut_walk.py`.
- **Generated room images** (Higgsfield GPT Image 2.6): main bedroom, second bedroom and bathroom, styled from the living-room frame.
- **Scroll cue** on the first scene (desktop), fading as soon as you scroll.
- **Property Explorer** replaces the old residence picker (`src/components/site/explorer/`):
  - Building: three towers, click any floor.
  - Floor: plate with four homes, coloured by status.
  - Home: floor plan with room hotspots, a camera that zooms to each room, and a "walk to next room" control.
  - Amenities: hotspots on the masterplan.
  - Booking still pre-fills the visit form.
- **Limits:** the 3 BHK third bedroom and dining room still show plan views only.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # outputs dist/
```

Every push to `main` builds the site and publishes it to GitHub Pages (see `.github/workflows/pages.yml`).

## Notes

- Plans, prices and availability are illustrative.
- This static version has no server, so the visit form checks the fields but does not send requests anywhere.
