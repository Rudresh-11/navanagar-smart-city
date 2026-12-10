import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

import {
  AMENITIES,
  PODIUM_FLOORS,
  floorCharacter,
  floorSummary,
  planFor,
  roomSize,
  type FloorPlan,
  type Room,
} from "@/explorer-data";
import {
  FIRST_RESIDENTIAL_FLOOR,
  TOWERS,
  availableInTower,
  formatArea,
  formatPrice,
  towerById,
  type TowerId,
  type Unit,
} from "@/site-data";

import "./explorer.css";

type View = "building" | "floor" | "home" | "amenities";

const VIEWS: { id: View; label: string }[] = [
  { id: "building", label: "Building" },
  { id: "floor", label: "Floor" },
  { id: "home", label: "Home" },
  { id: "amenities", label: "Amenities" },
];

const STATUS_LABEL = { available: "Available", reserved: "Reserved", sold: "Sold" } as const;

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Space / Enter activation for SVG elements acting as buttons. */
const onActivate = (fn: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fn();
  }
};

export function PropertyExplorer({ onBook }: { onBook: (code: string) => void }) {
  const [view, setView] = useState<View>("building");
  const [towerId, setTowerId] = useState<TowerId>("B");
  const [floor, setFloor] = useState(33);
  const [unitCode, setUnitCode] = useState<string | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [amenityId, setAmenityId] = useState(AMENITIES[0].id);

  const tower = towerById(towerId);
  const summary = useMemo(() => floorSummary(towerId, floor), [towerId, floor]);
  const unit =
    summary.units.find((u) => u.code === unitCode) ??
    summary.units.find((u) => u.status === "available") ??
    summary.units[0];
  const plan = planFor(unit);
  const room = plan.rooms.find((r) => r.id === roomId) ?? null;

  const changeFloor = (next: number, t: TowerId = towerId) => {
    const top = towerById(t).floors;
    setFloor(Math.min(top, Math.max(FIRST_RESIDENTIAL_FLOOR, next)));
    setUnitCode(null);
    setRoomId(null);
  };
  const changeTower = (id: TowerId, nextFloor?: number) => {
    setTowerId(id);
    changeFloor(nextFloor ?? Math.min(floor, towerById(id).floors), id);
  };
  const pickUnit = (code: string) => {
    setUnitCode(code);
    setRoomId(null);
  };
  const enterHome = (code: string = unit.code) => {
    pickUnit(code);
    setRoomId("living");
    setView("home");
  };

  const crumbs: { label: string; to?: View; onClick?: () => void }[] = [
    { label: tower.name, to: "building" },
    { label: `Floor ${floor}`, to: "floor" },
  ];
  if (view === "home") {
    crumbs.push({ label: unit.code, onClick: () => setRoomId(null) });
    if (room) crumbs.push({ label: room.name });
  }

  return (
    <section className="nv-res nv-x" id="residences" aria-labelledby="res-title">
      <div className="nv-x__head">
        <div>
          <p className="nv-eyebrow">Explore the residences</p>
          <h2 id="res-title" className="nv-h2">Building, floor, home, room.</h2>
        </div>
        <div className="nv-x__tabs" role="tablist" aria-label="Explorer views">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={view === v.id}
              aria-controls="explorer-stage"
              className="nv-x__tab"
              onClick={() => setView(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {view !== "amenities" ? (
        <nav className="nv-x__crumbs" aria-label="Where you are">
          <span>Navanagar</span>
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            const go = c.onClick ?? (c.to ? () => setView(c.to as View) : undefined);
            return (
              <span key={c.label} className="nv-x__crumb">
                <span aria-hidden="true" className="nv-x__sep">/</span>
                {go && !last ? (
                  <button type="button" onClick={go}>{c.label}</button>
                ) : (
                  <span aria-current={last ? "location" : undefined}>{c.label}</span>
                )}
              </span>
            );
          })}
        </nav>
      ) : (
        <p className="nv-x__crumbs">Shared spaces across the district</p>
      )}

      <div className="nv-x__grid">
        <div className="nv-x__stage" id="explorer-stage" role="tabpanel" aria-label={`${view} view`}>
          <div className="nv-x__view" key={view === "home" ? `home-${unit.code}` : view}>
            {view === "building" && (
              <BuildingView
                floor={floor}
                towerId={towerId}
                onPick={(t, f) => (t === towerId ? changeFloor(f) : changeTower(t, f))}
                onOpen={() => setView("floor")}
                onAmenities={() => setView("amenities")}
              />
            )}
            {view === "floor" && (
              <FloorView units={summary.units} active={unit} onPick={pickUnit} onEnter={enterHome} floor={floor} />
            )}
            {view === "home" && <HomeView plan={plan} room={room} onRoom={setRoomId} />}
            {view === "amenities" && <AmenitiesView active={amenityId} onPick={setAmenityId} />}
          </div>
        </div>

        <aside className="nv-x__panel" aria-live="polite">
          {view === "building" && (
            <BuildingPanel
              towerId={towerId}
              floor={floor}
              summary={summary}
              onTower={(id) => changeTower(id)}
              onFloor={changeFloor}
              onOpen={() => setView("floor")}
            />
          )}
          {view === "floor" && (
            <FloorPanel
              units={summary.units}
              active={unit}
              onPick={pickUnit}
              onEnter={() => enterHome()}
              onBook={onBook}
              onFloor={changeFloor}
              floor={floor}
              top={tower.floors}
            />
          )}
          {view === "home" && (
            <HomePanel unit={unit} plan={plan} room={room} onRoom={setRoomId} onBook={onBook} onBack={() => setView("floor")} />
          )}
          {view === "amenities" && <AmenityPanel active={amenityId} onPick={setAmenityId} />}
        </aside>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Building                                                            */
/* ------------------------------------------------------------------ */

const B_W = 620;
const B_GROUND = 500;
const B_PODIUM = 468;
const B_TOP = 70;
const MAX_FLOORS = Math.max(...TOWERS.map((t) => t.floors));
const FH = (B_PODIUM - B_TOP) / (MAX_FLOORS - PODIUM_FLOORS);
const TOWER_X: Record<TowerId, number> = { A: 70, B: 250, C: 430 };
const TOWER_W = 120;

const floorY = (f: number) => B_PODIUM - (f - PODIUM_FLOORS) * FH;

function BuildingView({
  towerId,
  floor,
  onPick,
  onOpen,
  onAmenities,
}: {
  towerId: TowerId;
  floor: number;
  onPick: (t: TowerId, f: number) => void;
  onOpen: () => void;
  onAmenities: () => void;
}) {
  const [hover, setHover] = useState<{ t: TowerId; f: number } | null>(null);
  const shown = hover ?? { f: floor, t: towerId };
  const sx = TOWER_X[towerId];

  return (
    <svg className="nv-bld" viewBox={`0 0 ${B_W} 540`} role="img" aria-label={`Three towers. ${towerById(towerId).name}, floor ${floor} selected.`}>
      <defs>
        <linearGradient id="nv-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#13263a" />
          <stop offset="0.7" stopColor="#1d3146" />
          <stop offset="1" stopColor="#3a3346" />
        </linearGradient>
        <linearGradient id="nv-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a3d52" />
          <stop offset="0.5" stopColor="#3b4f63" />
          <stop offset="1" stopColor="#263749" />
        </linearGradient>
      </defs>
      <rect width={B_W} height="540" fill="url(#nv-sky)" />
      {/* distant city */}
      <g fill="#20344a" opacity="0.9">
        {Array.from({ length: 26 }, (_, i) => {
          const h = 30 + ((i * 53) % 70);
          return <rect key={i} x={i * 24} y={B_GROUND - h} width={20} height={h} />;
        })}
      </g>

      {TOWERS.map((t) => {
        const x = TOWER_X[t.id];
        const selected = t.id === towerId;
        const topY = floorY(t.floors);
        return (
          <g key={t.id} className="nv-bld__tower" data-selected={selected}>
            <rect x={x + 8} y={topY - 14} width={TOWER_W - 16} height={10} rx={5} className="nv-bld__crown" />
            {Array.from({ length: t.floors - PODIUM_FLOORS }, (_, i) => {
              const f = i + FIRST_RESIDENTIAL_FLOOR;
              const y = floorY(f);
              const lit = (f * 7 + t.id.charCodeAt(0)) % 5 !== 0;
              return (
                <rect
                  key={f}
                  className="nv-bld__floor"
                  data-lit={lit}
                  x={x}
                  y={y}
                  width={TOWER_W}
                  height={FH - 1.4}
                  rx={(FH - 1.4) / 2}
                  tabIndex={-1}
                  onPointerEnter={() => setHover({ f, t: t.id })}
                  onPointerLeave={() => setHover(null)}
                  onClick={() => onPick(t.id, f)}
                >
                  <title>{`${t.name}, floor ${f}`}</title>
                </rect>
              );
            })}
            <text x={x + TOWER_W / 2} y={B_GROUND + 26} className="nv-bld__name" textAnchor="middle">
              {t.name}
            </text>
          </g>
        );
      })}

      {/* podium with shops and park: a door into Amenities */}
      <g
        className="nv-bld__podium"
        role="button"
        tabIndex={0}
        aria-label="Podium shops and park. Open amenities."
        onClick={onAmenities}
        onKeyDown={onActivate(onAmenities)}
      >
        <rect x={40} y={B_PODIUM} width={B_W - 80} height={B_GROUND - B_PODIUM} rx={6} />
        <text x={B_W / 2} y={B_PODIUM + 21} textAnchor="middle">Podium · shops, cafés, park</text>
      </g>

      {/* selected floor marker, glides between floors */}
      <g className="nv-bld__mark" style={{ transform: `translate(${sx}px, ${floorY(floor)}px)` }}>
        <rect x={-4} y={-2} width={TOWER_W + 8} height={FH + 2.6} rx={(FH + 2.6) / 2} />
      </g>
      <g
        className="nv-bld__label"
        style={{ transform: `translate(${TOWER_X[shown.t] + TOWER_W + 10}px, ${floorY(shown.f) + FH / 2}px)` }}
      >
        <line x1={0} x2={18} y1={0} y2={0} />
        <text x={24} y={4}>{`Floor ${shown.f}`}</text>
      </g>

      <g
        className="nv-bld__open"
        role="button"
        tabIndex={0}
        aria-label={`Open the plan for floor ${floor}`}
        onClick={onOpen}
        onKeyDown={onActivate(onOpen)}
      >
        <rect x={B_W - 186} y={18} width={168} height={34} rx={17} />
        <text x={B_W - 102} y={40} textAnchor="middle">Open floor plan →</text>
      </g>
    </svg>
  );
}

function BuildingPanel({
  towerId,
  floor,
  summary,
  onTower,
  onFloor,
  onOpen,
}: {
  towerId: TowerId;
  floor: number;
  summary: ReturnType<typeof floorSummary>;
  onTower: (id: TowerId) => void;
  onFloor: (f: number) => void;
  onOpen: () => void;
}) {
  const tower = towerById(towerId);
  const counts = useMemo(
    () => Object.fromEntries(TOWERS.map((t) => [t.id, availableInTower(t.id)])) as Record<TowerId, number>,
    [],
  );
  const character = floorCharacter(floor, tower.floors);

  return (
    <div className="nv-x__stack">
      <div className="nv-tabs" role="tablist" aria-label="Towers">
        {TOWERS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === towerId} className="nv-tab" onClick={() => onTower(t.id)}>
            <span className="nv-tab__id">{t.id}</span>
            <span className="nv-tab__meta">{counts[t.id]} available</span>
          </button>
        ))}
      </div>

      <div className="nv-floor">
        <div className="nv-floor__read">
          <img src="assets/icons/tower.png" alt="" width={28} height={28} />
          <div>
            <p className="nv-floor__label">{tower.name} · {tower.floors} floors</p>
            <p className="nv-floor__value">Floor {floor}</p>
          </div>
        </div>
        <label className="nv-sr" htmlFor="floor-range">Floor</label>
        <input
          id="floor-range"
          className="nv-floor__range"
          type="range"
          min={FIRST_RESIDENTIAL_FLOOR}
          max={tower.floors}
          value={floor}
          onChange={(e) => onFloor(Number(e.target.value))}
        />
        <div className="nv-floor__steps">
          <button type="button" className="nv-step" onClick={() => onFloor(floor - 1)} disabled={floor <= FIRST_RESIDENTIAL_FLOOR}>
            Floor below
          </button>
          <button type="button" className="nv-step" onClick={() => onFloor(floor + 1)} disabled={floor >= tower.floors}>
            Floor above
          </button>
        </div>
      </div>

      <div className="nv-x__info">
        <p className="nv-x__band">{character.band}</p>
        <p className="nv-x__muted">{character.outlook}</p>
        <dl className="nv-x__facts">
          <div><dt>Homes</dt><dd className="nv-mono">4</dd></div>
          <div><dt>Available</dt><dd className="nv-mono">{summary.available}</dd></div>
          <div>
            <dt>From</dt>
            <dd className="nv-mono">{summary.minPrice ? formatPrice(summary.minPrice) : "—"}</dd>
          </div>
        </dl>
      </div>

      <button type="button" className="nv-x__go" onClick={onOpen}>
        <span>See the four homes on floor {floor}</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Floor                                                               */
/* ------------------------------------------------------------------ */

/** Floor plate, north up: unit number → rectangle in a 800 × 520 box. */
const PLATE: Record<number, [number, number, number, number]> = {
  1: [380, 30, 390, 200], // NE corner 3 BHK
  2: [30, 30, 330, 200], // N 2 BHK
  3: [470, 290, 300, 200], // S 2 BHK
  4: [30, 290, 420, 200], // SW corner 3 BHK
};

function FloorView({
  units,
  active,
  floor,
  onPick,
  onEnter,
}: {
  units: Unit[];
  active: Unit;
  floor: number;
  onPick: (code: string) => void;
  onEnter: (code: string) => void;
}) {
  return (
    <svg className="nv-plate" viewBox="0 0 800 560" role="group" aria-label={`Floor ${floor} plate with four homes`}>
      <rect x={14} y={14} width={772} height={492} rx={28} className="nv-plate__slab" />
      <rect x={30} y={240} width={740} height={40} className="nv-plate__corridor" />
      <g className="nv-plate__core">
        <rect x={340} y={232} width={120} height={56} rx={6} />
        <text x={400} y={265} textAnchor="middle">Lifts · stairs</text>
      </g>
      {units.map((u) => {
        const [x, y, w, h] = PLATE[u.number];
        const selected = u.code === active.code;
        return (
          <g
            key={u.code}
            className="nv-plate__unit"
            data-status={u.status}
            data-selected={selected}
            role="button"
            tabIndex={0}
            aria-pressed={selected}
            aria-label={`${u.code}, ${u.type}, ${STATUS_LABEL[u.status]}`}
            onClick={() => (selected ? onEnter(u.code) : onPick(u.code))}
            onDoubleClick={() => onEnter(u.code)}
            onKeyDown={onActivate(() => (selected ? onEnter(u.code) : onPick(u.code)))}
          >
            <rect x={x} y={y} width={w} height={h} rx={10} />
            <text x={x + 22} y={y + 42} className="nv-plate__num">{String(u.number).padStart(2, "0")}</text>
            <text x={x + 22} y={y + 70} className="nv-plate__type">{u.type}</text>
            <text x={x + 22} y={y + h - 22} className="nv-plate__state">
              {STATUS_LABEL[u.status]}
              {u.status !== "sold" ? ` · ${formatPrice(u.price)}` : ""}
            </text>
            {selected ? (
              <text x={x + w - 22} y={y + 42} textAnchor="end" className="nv-plate__enter">Enter →</text>
            ) : null}
          </g>
        );
      })}
      <g className="nv-plate__compass" transform="translate(745 535)">
        <path d="M0 -14 L6 4 L0 0 L-6 4 Z" />
        <text y={-20} textAnchor="middle">N</text>
      </g>
      <text x={30} y={540} className="nv-plate__note">Window walls face out on every side. Tap a home, tap again to step inside.</text>
    </svg>
  );
}

function FloorPanel({
  units,
  active,
  floor,
  top,
  onPick,
  onEnter,
  onBook,
  onFloor,
}: {
  units: Unit[];
  active: Unit;
  floor: number;
  top: number;
  onPick: (code: string) => void;
  onEnter: () => void;
  onBook: (code: string) => void;
  onFloor: (f: number) => void;
}) {
  return (
    <div className="nv-x__stack">
      <div className="nv-floor__steps">
        <button type="button" className="nv-step" onClick={() => onFloor(floor - 1)} disabled={floor <= FIRST_RESIDENTIAL_FLOOR}>
          Floor below
        </button>
        <button type="button" className="nv-step" onClick={() => onFloor(floor + 1)} disabled={floor >= top}>
          Floor above
        </button>
      </div>
      <ul className="nv-units">
        {units.map((u) => (
          <li key={u.code}>
            <button
              type="button"
              className="nv-units__row"
              data-status={u.status}
              aria-pressed={u.code === active.code}
              onClick={() => onPick(u.code)}
            >
              <span className="nv-mono">{u.code}</span>
              <span>{u.type}</span>
              <span className="nv-mono nv-units__price">{u.status === "sold" ? "Sold" : formatPrice(u.price)}</span>
            </button>
          </li>
        ))}
      </ul>
      <UnitCard unit={active} onBook={onBook} />
      <button type="button" className="nv-x__go" onClick={onEnter}>
        <span>Walk through {active.code}</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}

function UnitCard({ unit, onBook }: { unit: Unit; onBook: (code: string) => void }) {
  return (
    <div className="nv-x__unit">
      <div className="nv-unit__top">
        <p className="nv-mono nv-unit__code">{unit.code}</p>
        <p className="nv-unit__status" data-status={unit.status}>{STATUS_LABEL[unit.status]}</p>
      </div>
      <p className="nv-unit__title">{unit.type}, {unit.facing}</p>
      <dl className="nv-specs">
        <div><dt>Sq ft</dt><dd>{unit.area.toLocaleString("en-IN")}</dd></div>
        <div><dt>Beds</dt><dd>{unit.beds}</dd></div>
        <div><dt>Baths</dt><dd>{unit.baths}</dd></div>
        <div><dt>Floor</dt><dd>{unit.floor}</dd></div>
      </dl>
      <div className="nv-unit__foot">
        <div>
          <p className="nv-unit__price-label">Price</p>
          <p className="nv-unit__price">{unit.status === "sold" ? "Sold" : formatPrice(unit.price)}</p>
        </div>
        <button type="button" className="nv-cta-unit" disabled={unit.status === "sold"} onClick={() => onBook(unit.code)}>
          <img src="assets/icons/key.png" alt="" width={20} height={20} />
          <span>Book a visit</span>
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

const PAD = 0.6;

/** Eases the SVG viewBox toward a target, like a camera moving over the plan. */
function useCameraBox(target: [number, number, number, number]) {
  const [box, setBox] = useState(target);
  const boxRef = useRef(target);
  const key = target.join(",");

  useEffect(() => {
    const goal = key.split(",").map(Number) as [number, number, number, number];
    if (reduceMotion()) {
      boxRef.current = goal;
      setBox(goal);
      return;
    }
    let frame = 0;
    const step = () => {
      const cur = boxRef.current;
      const next = cur.map((v, i) => v + (goal[i] - v) * 0.14) as [number, number, number, number];
      const done = next.every((v, i) => Math.abs(v - goal[i]) < 0.005);
      boxRef.current = done ? goal : next;
      setBox(boxRef.current);
      if (!done) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return box;
}

function HomeView({ plan, room, onRoom }: { plan: FloorPlan; room: Room | null; onRoom: (id: string | null) => void }) {
  const full: [number, number, number, number] = [-PAD, -PAD - 0.4, plan.width + PAD * 2, plan.depth + PAD * 2 + 0.4];
  let target = full;
  if (room) {
    // frame the room with some context, keeping the plan's aspect ratio
    const [x, y, w, h] = room.rect;
    const aspect = full[2] / full[3];
    let tw = Math.max(w + 3, (h + 3) * aspect);
    tw = Math.min(tw, full[2]);
    const th = tw / aspect;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const tx = Math.min(Math.max(cx - tw / 2, full[0]), full[0] + full[2] - tw);
    const ty = Math.min(Math.max(cy - th / 2, full[1]), full[1] + full[3] - th);
    target = [tx, ty, tw, th];
  }
  const box = useCameraBox(target);
  const zoom = full[2] / box[2];

  return (
    <div className="nv-home">
      <svg
        className="nv-home__plan"
        viewBox={box.join(" ")}
        role="group"
        aria-label={`Floor plan${room ? `, ${room.name} selected` : ""}`}
        style={{ ["--z" as string]: zoom }}
      >
        <rect x={-0.15} y={-0.15} width={plan.width + 0.3} height={plan.depth + 0.3} className="nv-home__shell" />
        {plan.rooms.map((r) => {
          const [x, y, w, h] = r.rect;
          const selected = r.id === room?.id;
          const go = () => onRoom(selected ? null : r.id);
          return (
            <g
              key={r.id}
              className="nv-home__room"
              data-kind={r.kind}
              data-selected={selected}
              data-visit={Boolean(r.hotspot)}
              {...(r.hotspot
                ? {
                    "aria-label": `${r.name}, ${roomSize(r)}`,
                    "aria-pressed": selected,
                    onClick: go,
                    onKeyDown: onActivate(go),
                    role: "button",
                    tabIndex: 0,
                  }
                : {})}
            >
              <rect x={x} y={y} width={w} height={h} />
              <text x={x + 0.25} y={y + 0.5} className="nv-home__name">{r.name}</text>
              {w > 2.1 && h > 1.4 ? (
                <text x={x + 0.25} y={y + 0.9} className="nv-home__size">{roomSize(r)}</text>
              ) : null}
              {r.hotspot ? (
                <g className="nv-home__hot" transform={`translate(${x + w / 2} ${y + h / 2 + 0.2})`}>
                  <circle r={0.42} className="nv-home__pulse" />
                  <circle r={0.2} />
                </g>
              ) : null}
            </g>
          );
        })}
        {/* glazing along the outward faces */}
        <line x1={0} y1={-0.15} x2={plan.width} y2={-0.15} className="nv-home__glass" />
        <line x1={-0.15} y1={0} x2={-0.15} y2={plan.id === "3bhk" ? 6.3 : 6} className="nv-home__glass" />
        {plan.id === "3bhk" ? (
          <line x1={plan.width + 0.15} y1={0} x2={plan.width + 0.15} y2={5.5} className="nv-home__glass" />
        ) : null}
        <text x={0} y={-0.45} className="nv-home__view">Window wall · view side</text>
      </svg>
      {room ? (
        <button type="button" className="nv-home__reset" onClick={() => onRoom(null)}>
          Whole plan
        </button>
      ) : null}
    </div>
  );
}

function HomePanel({
  unit,
  plan,
  room,
  onRoom,
  onBook,
  onBack,
}: {
  unit: Unit;
  plan: FloorPlan;
  room: Room | null;
  onRoom: (id: string | null) => void;
  onBook: (code: string) => void;
  onBack: () => void;
}) {
  const walk = plan.walk;
  const idx = room ? walk.indexOf(room.id) : -1;
  const next = plan.rooms.find((r) => r.id === walk[(idx + 1) % walk.length]);
  const prev = idx > 0 ? plan.rooms.find((r) => r.id === walk[idx - 1]) : null;

  return (
    <div className="nv-x__stack">
      <div className="nv-x__homehead">
        <div>
          <p className="nv-mono nv-unit__code">{unit.code}</p>
          <p className="nv-x__muted">{unit.type} · {formatArea(unit.area)} · {unit.facing}</p>
        </div>
        <p className="nv-unit__status" data-status={unit.status}>{STATUS_LABEL[unit.status]}</p>
      </div>

      {room ? (
        <div className="nv-x__room" key={`${plan.id}-${room.id}`}>
          {room.photo ? (
            <figure className="nv-x__photo">
              <img src={room.photo.src} alt={room.photo.alt} style={{ objectPosition: room.photo.position }} loading="lazy" />
            </figure>
          ) : (
            <p className="nv-x__nophoto">Plan view only. Photos of this room are not ready yet; see it on a site visit.</p>
          )}
          <p className="nv-x__band">{room.name}</p>
          <p className="nv-mono nv-x__muted">{roomSize(room)}</p>
          {room.note ? <p className="nv-x__note">{room.note}</p> : null}
        </div>
      ) : (
        <div className="nv-x__room">
          <p className="nv-x__band">Choose a room</p>
          <p className="nv-x__muted">Tap a glowing point on the plan, or start the walk below.</p>
          <ul className="nv-x__roomlist">
            {walk.map((id) => {
              const r = plan.rooms.find((x) => x.id === id);
              return r ? (
                <li key={id}>
                  <button type="button" onClick={() => onRoom(id)}>
                    <span>{r.name}</span>
                    <span className="nv-mono">{roomSize(r)}</span>
                  </button>
                </li>
              ) : null;
            })}
          </ul>
        </div>
      )}

      <div className="nv-x__walk">
        <button type="button" className="nv-step" onClick={() => (prev ? onRoom(prev.id) : onBack())}>
          ← {prev ? prev.name : "Floor plate"}
        </button>
        <button type="button" className="nv-x__go nv-x__go--tight" onClick={() => next && onRoom(next.id)}>
          <span>{room ? `Walk to ${next?.name.toLowerCase()}` : "Start the walk"}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="nv-unit__foot">
        <div>
          <p className="nv-unit__price-label">Price</p>
          <p className="nv-unit__price">{unit.status === "sold" ? "Sold" : formatPrice(unit.price)}</p>
        </div>
        <button type="button" className="nv-cta-unit" disabled={unit.status === "sold"} onClick={() => onBook(unit.code)}>
          <img src="assets/icons/key.png" alt="" width={20} height={20} />
          <span>Book a visit</span>
        </button>
      </div>
      <p className="nv-x__fine">Plans and room sizes are illustrative. Photos show a sample finish; bedroom and bath images are generated.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Amenities                                                           */
/* ------------------------------------------------------------------ */

function AmenitiesView({ active, onPick }: { active: string; onPick: (id: string) => void }) {
  return (
    <div className="nv-amen">
      <img
        className="nv-amen__img"
        src="assets/img/masterplan.webp"
        alt="Aerial view of the district: three towers, a central park with a water channel, a tram line and solar roofs"
        loading="lazy"
        width={1800}
        height={1007}
      />
      {AMENITIES.map((a, i) => (
        <button
          key={a.id}
          type="button"
          className="nv-amen__hot"
          aria-pressed={a.id === active}
          aria-label={a.name}
          style={{ left: `${a.at[0]}%`, top: `${a.at[1]}%` }}
          onClick={() => onPick(a.id)}
        >
          <span aria-hidden="true">{i + 1}</span>
        </button>
      ))}
    </div>
  );
}

function AmenityPanel({ active, onPick }: { active: string; onPick: (id: string) => void }) {
  const a = AMENITIES.find((x) => x.id === active) ?? AMENITIES[0];
  return (
    <div className="nv-x__stack">
      <ol className="nv-x__amenlist">
        {AMENITIES.map((x, i) => (
          <li key={x.id}>
            <button type="button" aria-pressed={x.id === active} onClick={() => onPick(x.id)}>
              <span className="nv-mono">{String(i + 1).padStart(2, "0")}</span>
              <span>{x.name}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="nv-x__room" key={a.id}>
        {a.photo ? (
          <figure className="nv-x__photo">
            <img src={a.photo.src} alt={a.photo.alt} loading="lazy" />
          </figure>
        ) : null}
        <div className="nv-bento__icons">
          {a.icons.map((n) => (
            <img key={n} src={`assets/icons/${n}.png`} alt="" width={28} height={28} />
          ))}
        </div>
        <p className="nv-x__band">{a.name}</p>
        <p className="nv-x__note">{a.body}</p>
      </div>
    </div>
  );
}
