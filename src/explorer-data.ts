/**
 * Explorer data: floor plans for the two home types, room details, floor
 * character by height and district amenities. Plans, sizes and prices are
 * illustrative, like the rest of the site.
 */
import { FIRST_RESIDENTIAL_FLOOR, unitsForFloor, type TowerId, type Unit } from "@/site-data";

export type RoomKind =
  | "living" | "dining" | "kitchen" | "bed" | "bath" | "balcony" | "foyer" | "utility" | "wardrobe";

export interface RoomPhoto {
  src: string;
  alt: string;
  /** CSS object-position, to frame the room inside a shared photo. */
  position?: string;
}

export interface Room {
  id: string;
  name: string;
  kind: RoomKind;
  /** x, y, w, h in metres; y = 0 is the window side. */
  rect: [number, number, number, number];
  /** Rooms with a hotspot can be visited; the rest are labelled only. */
  hotspot?: boolean;
  note?: string;
  photo?: RoomPhoto;
}

export interface FloorPlan {
  id: "2bhk" | "3bhk";
  width: number;
  depth: number;
  rooms: Room[];
  /** Order the "walk to next room" control follows. */
  walk: string[];
}

const FILM = "Still from the walkthrough film";
const BED = { alt: "Main bedroom: king bed facing tall windows over the city at dusk, oak wardrobes", src: "assets/rooms/bedroom.webp" };
const BED2 = { alt: "Second bedroom: double bed, oak desk under a window, city view at dusk", src: "assets/rooms/bedroom-2.webp" };
const BATH = { alt: "En-suite bathroom: oak vanity with twin basins, backlit mirror and glass shower", src: "assets/rooms/bath.webp" };

const PLAN_2BHK: FloorPlan = {
  depth: 8.6,
  id: "2bhk",
  rooms: [
    { hotspot: true, id: "balcony", kind: "balcony", name: "Balcony", note: "A full-width deck off the living room, deep enough for two chairs and a planter.", photo: { alt: `${FILM}: the city at dusk through the living-room glass`, src: "assets/rooms/view.webp" }, rect: [0, 0, 6.0, 1.5] },
    { hotspot: true, id: "living", kind: "living", name: "Living room", note: "Floor-to-ceiling glass, oak panelling and a corner for a reading chair.", photo: { alt: `${FILM}: living room with a cream sectional, round coffee table and kitchen beyond`, src: "assets/rooms/living.webp" }, rect: [0, 1.5, 6.0, 4.5] },
    { hotspot: true, id: "dining", kind: "dining", name: "Dining", note: "Room for a six-seat table beside the window, with a pendant over it.", photo: { alt: `${FILM}: dining table for six beside tall windows`, src: "assets/rooms/dining.webp" }, rect: [6.0, 1.5, 3.0, 2.6] },
    { hotspot: true, id: "kitchen", kind: "kitchen", name: "Kitchen", note: "Island with four stools, full-height oak storage and an under-cabinet light line.", photo: { alt: `${FILM}: kitchen island with four stools under a light line`, src: "assets/rooms/kitchen.webp" }, rect: [6.0, 4.1, 3.0, 2.5] },
    { hotspot: true, id: "bed1", kind: "bed", name: "Main bedroom", note: "Window-side bedroom with its own bathroom and a full wall of wardrobes.", photo: BED, rect: [9.0, 1.5, 3.4, 3.9] },
    { hotspot: true, id: "bath1", kind: "bath", name: "En-suite bath", note: "Walk-in shower, twin basins and a frosted window.", photo: BATH, rect: [9.0, 5.4, 3.4, 1.9] },
    { id: "utility", kind: "utility", name: "Utility", rect: [9.0, 7.3, 3.4, 1.3] },
    { hotspot: true, id: "bed2", kind: "bed", name: "Second bedroom", note: "Fits a double bed and a desk; works as a study or a child's room.", photo: BED2, rect: [0, 6.0, 3.4, 2.6] },
    { id: "bath2", kind: "bath", name: "Bath & laundry", rect: [3.4, 6.0, 2.6, 2.6] },
    { id: "foyer", kind: "foyer", name: "Entry", rect: [6.0, 6.6, 3.0, 2.0] },
  ],
  walk: ["living", "dining", "kitchen", "bed1", "bath1", "bed2", "balcony"],
  width: 12.4,
};

const CORNER = "Sample finish for the corner homes";

const PLAN_3BHK: FloorPlan = {
  depth: 10.6,
  id: "3bhk",
  rooms: [
    { hotspot: true, id: "balcony", kind: "balcony", name: "Wrap balcony", note: "Runs the full width of the home, so living room and main bedroom both open onto it.", photo: { alt: `${FILM}: the city at dusk through the living-room glass`, src: "assets/rooms/view.webp" }, rect: [0, 0, 14.6, 1.5] },
    { hotspot: true, id: "living", kind: "living", name: "Living room", note: "A corner living room with glass on two sides and a long view over the city.", photo: { alt: `${CORNER}: curved sofa, oak tables and a glass corner over the city`, position: "60% 60%", src: "assets/img/residence-interior.webp" }, rect: [0, 1.5, 6.4, 4.8] },
    { hotspot: true, id: "dining", kind: "dining", name: "Dining", note: "Seats eight, between the kitchen island and the corner glass.", rect: [6.4, 1.5, 3.6, 3.0] },
    { hotspot: true, id: "kitchen", kind: "kitchen", name: "Kitchen", note: "Slatted oak wall, stone splashback and a three-stool island.", photo: { alt: `${CORNER}: slatted oak kitchen with stone splashback and an island`, position: "12% 40%", src: "assets/img/residence-interior.webp" }, rect: [6.4, 4.5, 3.6, 2.6] },
    { hotspot: true, id: "bed1", kind: "bed", name: "Main bedroom", note: "Corner bedroom onto the balcony, with a walk-in wardrobe and en-suite.", photo: BED, rect: [10.0, 1.5, 4.6, 4.0] },
    { hotspot: true, id: "bath1", kind: "bath", name: "En-suite bath", note: "Freestanding tub, walk-in shower and twin basins.", photo: BATH, rect: [10.0, 5.5, 2.4, 1.9] },
    { id: "wardrobe", kind: "wardrobe", name: "Walk-in", rect: [12.4, 5.5, 2.2, 1.9] },
    { hotspot: true, id: "bed3", kind: "bed", name: "Third bedroom", note: "Quiet side of the home; sized for a guest room or a home office.", rect: [10.0, 7.4, 4.6, 3.2] },
    { hotspot: true, id: "bed2", kind: "bed", name: "Second bedroom", note: "Double bed, desk and a built-in wardrobe.", photo: BED2, rect: [0, 6.3, 3.6, 4.3] },
    { id: "bath2", kind: "bath", name: "Bath", rect: [3.6, 6.3, 2.8, 2.0] },
    { id: "utility", kind: "utility", name: "Utility", rect: [3.6, 8.3, 2.8, 2.3] },
    { id: "foyer", kind: "foyer", name: "Entry", rect: [6.4, 7.1, 3.6, 3.5] },
  ],
  walk: ["living", "dining", "kitchen", "bed1", "bath1", "bed3", "bed2", "balcony"],
  width: 14.6,
};

export function planFor(unit: Unit): FloorPlan {
  return unit.beds >= 3 ? PLAN_3BHK : PLAN_2BHK;
}

export function roomSize(room: Room): string {
  const [, , w, h] = room.rect;
  return `${w.toFixed(1)} × ${h.toFixed(1)} m`;
}

/** What a floor feels like, by height. */
export function floorCharacter(floor: number, top: number): { band: string; outlook: string } {
  if (floor >= top - 3) return { band: "Sky residences", outlook: "Top of the tower, clear of every neighbour." };
  if (floor >= 30) return { band: "Skyline level", outlook: "Above the district, with the city skyline to the south-west." };
  if (floor >= 13) return { band: "City level", outlook: "Open city views over the tram boulevard." };
  return { band: "Garden level", outlook: "Tree-top outlook over the podium park and water channel." };
}

export interface FloorSummary {
  available: number;
  minPrice: number | null;
  maxPrice: number | null;
  units: Unit[];
}

export function floorSummary(tower: TowerId, floor: number): FloorSummary {
  const units = unitsForFloor(tower, floor);
  const open = units.filter((u) => u.status !== "sold").map((u) => u.price);
  return {
    available: units.filter((u) => u.status === "available").length,
    maxPrice: open.length ? Math.max(...open) : null,
    minPrice: open.length ? Math.min(...open) : null,
    units,
  };
}

export const PODIUM_FLOORS = FIRST_RESIDENTIAL_FLOOR - 1;

export interface Amenity {
  id: string;
  name: string;
  body: string;
  /** Hotspot on the masterplan image, in percent. */
  at: [number, number];
  icons: string[];
  photo?: { src: string; alt: string };
}

export const AMENITIES: Amenity[] = [
  {
    at: [47, 72],
    body: "Twelve acres of shaded paths, water mirrors and play lawns between the towers, one lift ride from every home.",
    icons: ["leaf", "water"],
    id: "park",
    name: "Podium park & water channel",
    photo: { alt: "Residents walking through the podium park in the evening", src: "assets/img/podium-park.webp" },
  },
  {
    at: [26, 66],
    body: "Shops, cafés and playgrounds sit on the landscaped podium at the foot of each tower.",
    icons: ["tower", "key"],
    id: "podium",
    name: "Podium shops & cafés",
  },
  {
    at: [66, 72],
    body: "A 1.4 km tram loop links all three towers to the metro, with protected cycle lanes on every boulevard.",
    icons: ["tram", "bike"],
    id: "tram",
    name: "Tram loop & cycle lanes",
    photo: { alt: "A tram passing a tree-lined cycle lane at dusk", src: "assets/img/mobility.webp" },
  },
  {
    at: [88, 66],
    body: "2.6 MW of rooftop solar and roof gardens, with rainwater stored for the park.",
    icons: ["solar", "water"],
    id: "solar",
    name: "Rooftop solar & gardens",
    photo: { alt: "Solar panels beside a roof garden and pond at sunset", src: "assets/img/energy-roof.webp" },
  },
  {
    at: [37, 24],
    body: "Fibre to every home, app-based entry and building sensors that flag leaks before you notice them.",
    icons: ["network", "shield"],
    id: "connected",
    name: "Connected towers",
  },
];
