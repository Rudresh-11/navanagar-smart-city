/**
 * Scene data for the scroll-scrub journey. Scenes 1-4 are the original
 * single-shot film, split into four consecutive segments of the same take.
 * Scenes 5-6 are one generated take (Higgsfield MAGI-2) that starts on scene
 * 4's last frame and walks into the main bedroom; scene 7 is a push-in on its
 * final frame fading to the page colour (tools/cut_walk.py). Keep this array a module constant.
 */
import { createElement } from "react";

import type {
  ScrollScrubScene,
  ScrollScrubTheme,
} from "@/components/scroll-scrub/scroll-scrub";

export const scrollScrubTheme: ScrollScrubTheme = {
  accent: "#C8A26B",
  background: "#150E13",
  ink: "#EFE7DC",
  muted: "#A89BA4",
};

const pickFloor = createElement(
  "a",
  { className: "nv-cta-floor", href: "#residences" },
  "Pick a floor",
  createElement("span", { "aria-hidden": "true", className: "nv-cta-floor__arrow" }, "→"),
);

const exploreHome = createElement(
  "a",
  { className: "nv-cta-floor", href: "#residences" },
  "Explore floors and homes",
  createElement("span", { "aria-hidden": "true", className: "nv-cta-floor__arrow" }, "→"),
);

export const scrollScrubScenes: ScrollScrubScene[] = [
  {
    actions: pickFloor,
    body: "Three residential towers on a twelve acre park, a tram at the door and a grid that runs on the sun.",
    clip: "assets/world/scene-01.mp4",
    id: "district",
    kicker: "Dreamland Developers",
    label: "District",
    mobileClip: "assets/world/scene-01-mobile.mp4",
    mobilePoster: "assets/world/scene-01-mobile-poster.jpg",
    poster: "assets/world/scene-01-poster.jpg",
    scroll: 1.6,
    title: "A city that runs on foresight.",
  },
  {
    align: "right",
    body: "Every tower sits on a landscaped podium, so the street, the shops and the playgrounds are one lift ride away.",
    clip: "assets/world/scene-02.mp4",
    id: "towers",
    label: "Towers",
    mobileClip: "assets/world/scene-02-mobile.mp4",
    mobilePoster: "assets/world/scene-02-mobile-poster.jpg",
    poster: "assets/world/scene-02-poster.jpg",
    scroll: 1.6,
    tags: ["Tram at the door", "Rooftop solar", "Recycled water"],
    title: "Three towers. One quiet park.",
  },
  {
    body: "Choose a tower and a floor, compare the four homes on it and see the price before you visit.",
    clip: "assets/world/scene-03.mp4",
    id: "arrival",
    label: "Arrival",
    mobileClip: "assets/world/scene-03-mobile.mp4",
    mobilePoster: "assets/world/scene-03-mobile-poster.jpg",
    poster: "assets/world/scene-03-poster.jpg",
    scroll: 1.4,
    title: "Pick a floor. Step inside.",
  },
  {
    align: "right",
    body: "Oak panelling, wide glass and a balcony that looks over the whole district. Smart climate and access come built in.",
    clip: "assets/world/scene-04.mp4",
    id: "home",
    label: "Home",
    mobileClip: "assets/world/scene-04-mobile.mp4",
    mobilePoster: "assets/world/scene-04-mobile-poster.jpg",
    poster: "assets/world/scene-04-poster.jpg",
    scroll: 1.6,
    title: "Warm oak, cool light, the whole city.",
  },
  {
    body: "Turn from the skyline, past the reading corner, and follow the oak wall toward the bedrooms.",
    clip: "assets/world/scene-05.mp4",
    id: "living",
    kicker: "Living room · 6.0 × 4.5 m",
    label: "Living",
    mobileClip: "assets/world/scene-05-mobile.mp4",
    mobilePoster: "assets/world/scene-05-mobile-poster.jpg",
    poster: "assets/world/scene-05-poster.jpg",
    scroll: 1.3,
    title: "Stay a while by the glass.",
  },
  {
    align: "right",
    body: "A king bed facing the window, a full wall of oak wardrobes and the city lights beside you.",
    clip: "assets/world/scene-06.mp4",
    id: "bedroom",
    kicker: "Main bedroom",
    label: "Bedroom",
    mobileClip: "assets/world/scene-06-mobile.mp4",
    mobilePoster: "assets/world/scene-06-mobile-poster.jpg",
    poster: "assets/world/scene-06-poster.jpg",
    scroll: 1.8,
    title: "Wake up above the city.",
  },
  {
    actions: exploreHome,
    body: "Walk every room, compare the four homes on each floor and see the price before you visit.",
    clip: "assets/world/scene-07.mp4",
    id: "view",
    kicker: "The rest of the home",
    label: "Explore",
    mobileClip: "assets/world/scene-07-mobile.mp4",
    mobilePoster: "assets/world/scene-07-mobile-poster.jpg",
    poster: "assets/world/scene-07-poster.jpg",
    scroll: 1.0,
    title: "Now find your own floor.",
  },
];
