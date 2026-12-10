# Navanagar Smart City

A one-page website for a concept smart city district: a scroll-driven film flies from the skyline into a tower apartment, then visitors pick a tower, floor and home, explore the city systems and masterplan, and fill in a visit form.

All visuals (film, photos, icons, logo) were generated with Higgsfield AI.

## Upgrade (Dec 2026)

- **Hero walkthrough extended.** Scenes 1-4 (district to window to living room) are untouched. Scenes 5-7 continue inside the flat (living room, kitchen and dining, back to the view) and fade into the Explorer. They were rendered locally as camera moves over frames of scene 4, so scene 5 starts on scene 4's last frame. No new AI generation was used. The script is `tools/render_interior.py`.
- **Scroll cue** on the first scene (desktop), fading as soon as you scroll.
- **Property Explorer** replaces the old residence picker (`src/components/site/explorer/`):
  - Building: three towers, click any floor.
  - Floor: plate with four homes, coloured by status.
  - Home: floor plan with room hotspots, a camera that zooms to each room, and a "walk to next room" control.
  - Amenities: hotspots on the masterplan.
  - Booking still pre-fills the visit form.
- **Limits:** there is no bedroom or bathroom footage, so those rooms show plan views only. The 3 BHK corner homes use the separate sample-finish photo.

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
