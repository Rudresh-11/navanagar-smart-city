# Dreamland Developers: design brief

**Design read:** For home buyers and families comparing new city living; the register is calm, assured and quietly futuristic, like a well-run city at dusk.

**Concept spine:** "Arrive and step inside." The page is one continuous arrival: you fly into the district, rise up a tower, pass through a window, then pick your own floor and unit. Inspired by the user's reference video (tower residence site: skyline, floor picker, interior walkthrough), rebuilt as an original brand.

**Delivery tier:** cinema.

**Locked palette (velvet, Dec 2026):** five colours; surfaces and lines are `color-mix` of ink into the ground.
- Velvet night ground `#150E13`
- Red velvet `#8E2436`: fills only (CTAs, selected tab, selection). It is too dark to read as text or a thin line on the ground.
- Lantern brass `#C8A26B`: eyebrows, focus rings, links, "available" units, lit floors
- Bone ink `#EFE7DC`, dusk mauve muted ink `#A89BA4`
- Defense: red velvet picks up the oxblood cushions and leather in the interiors; brass is the colour of the lit windows, so "available" reads as a lit home. Red never marks status, because in listings red reads as "sold". Scene 7 of the film fades to the ground colour, so a ground change means re-tinting that clip (`tools/cut_walk.py`).

**Locked type (Dec 2026, via ui-ux-pro-max luxury real-estate pairings):** Cormorant 500/600 for display (hero titles, section heads, big figures), Montserrat 400 to 600 for body and UI, IBM Plex Mono for unit codes, prices and specs. The scale is 80% of the original, with floors: labels 12px, body/UI 13px, lead 13.5px. Touch screens keep form fields at 16px so iOS doesn't zoom. Cormorant runs small, so its tracking stays near 0, never the tight negative tracking a sans takes.

Animation mode: animated-website

**Journey shape:** single-shot. One 15s continuous film, split into four exact consecutive segments so each chapter owns a slice (seams are adjacent frames of one take).

**Journey:**
1. District (0 to 4s): wide dusk aerial of three towers on the park podium. "A city that runs on foresight." CTA: Pick a floor.
2. Towers (4 to 8s): glide toward the middle tower. "Three towers. One quiet park." Tags: tram at the door, rooftop solar.
3. Arrival (8 to 11.5s): rise up the facade to one window. "Pick a floor. Step inside."
4. Home (11.5 to 15s): through the glass into the oak living room. "Warm oak, cool light, the whole city."

**World grammar:** photoreal blue-hour architectural film; slate sky, steel glass, warm window light, jade trees; slow constant forward camera, no cuts, no text.

**Mobile framing:** towers and window kept center-safe; 720p mobile encodes; copy anchored to the bottom with a gradient scrim.

**Delivery budget:** desktop clips <= 32 MiB total, mobile <= 16 MiB total.

**Section plan:**
1. Journey (scroll-scrub, full-bleed film + chapters)
2. Residences: interactive tower / floor / unit picker with detail panel (app panel family)
3. City systems: bento of images + generated icons (bento family)
4. Masterplan: full-bleed aerial plate with product-facts strip (full-bleed band family)
5. Book a visit: split form + park photo (split family), real D1 persistence
6. Footer

**Asset plan:** storyboard (refs/), 15s film, interior, masterplan aerial, mobility street, rooftop energy, podium park, 9-glyph generated icon set, tower monogram + full head kit, cover/OG.

**CTA inventory:**
- Nav "Book a visit": outlined capsule, jade wash slides in from the left on hover.
- Chapter "Pick a floor": bare text link with an arrow that travels on hover.
- Unit panel "Book a visit": square bone block, label shifts up, jade bar grows underneath.
- Form "Send request": full-width jade slab with a press-in scale.
- Floor "below / above" steppers: mono ghost keys.
