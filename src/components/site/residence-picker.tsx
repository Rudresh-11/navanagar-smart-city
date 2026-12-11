import { useMemo, useState } from "react";

import {
  FIRST_RESIDENTIAL_FLOOR,
  TOWERS,
  availableInTower,
  formatArea,
  formatPrice,
  towerById,
  unitsForFloor,
  type TowerId,
} from "@/site-data";

const STATUS_LABEL = { available: "Available", reserved: "Reserved", sold: "Sold" } as const;

export function ResidencePicker({ onBook }: { onBook: (code: string) => void }) {
  const [towerId, setTowerId] = useState<TowerId>("B");
  const [floor, setFloor] = useState(33);
  const [selected, setSelected] = useState<string | null>(null);

  const tower = towerById(towerId);
  const units = useMemo(() => unitsForFloor(towerId, floor), [towerId, floor]);
  const counts = useMemo(
    () => Object.fromEntries(TOWERS.map((t) => [t.id, availableInTower(t.id)])) as Record<TowerId, number>,
    [],
  );
  const active =
    units.find((u) => u.code === selected) ?? units.find((u) => u.status === "available") ?? units[0];

  const changeFloor = (next: number) => {
    const clamped = Math.min(tower.floors, Math.max(FIRST_RESIDENTIAL_FLOOR, next));
    setFloor(clamped);
    setSelected(null);
  };

  const changeTower = (id: TowerId) => {
    setTowerId(id);
    setFloor((f) => Math.min(f, towerById(id).floors));
    setSelected(null);
  };

  return (
    <section className="nv-res" id="residences" aria-labelledby="res-title">
      <div className="nv-res__head">
        <h2 id="res-title" className="nv-h2">Choose your floor</h2>
        <p className="nv-lede">
          Pick a tower, move through the floors and compare the four homes on each level. Prices update as you go higher.
        </p>
      </div>

      <div className="nv-res__grid">
        <div className="nv-panel">
          <div className="nv-tabs" role="tablist" aria-label="Towers">
            {TOWERS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={t.id === towerId}
                className="nv-tab"
                onClick={() => changeTower(t.id)}
              >
                <span className="nv-tab__id">{t.id}</span>
                <span className="nv-tab__meta">{counts[t.id]} available</span>
              </button>
            ))}
          </div>

          <div className="nv-floor">
            <div className="nv-floor__read">
              <img src="assets/icons/tower.png" alt="" width={28} height={28} />
              <div>
                <p className="nv-floor__label">{tower.name}</p>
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
              onChange={(e) => changeFloor(Number(e.target.value))}
            />
            <div className="nv-floor__steps">
              <button type="button" className="nv-step" onClick={() => changeFloor(floor - 1)} disabled={floor <= FIRST_RESIDENTIAL_FLOOR}>
                Floor below
              </button>
              <button type="button" className="nv-step" onClick={() => changeFloor(floor + 1)} disabled={floor >= tower.floors}>
                Floor above
              </button>
            </div>
          </div>

          <div className="nv-plan" role="group" aria-label={`Homes on floor ${floor}`}>
            {units.map((u) => (
              <button
                key={u.code}
                type="button"
                className="nv-plan__cell"
                data-status={u.status}
                aria-pressed={u.code === active.code}
                onClick={() => setSelected(u.code)}
              >
                <span className="nv-mono">{String(u.number).padStart(2, "0")}</span>
                <span className="nv-plan__type">{u.type}</span>
                <span className="nv-plan__state">{STATUS_LABEL[u.status]}</span>
              </button>
            ))}
          </div>

          <ul className="nv-units">
            {units.map((u) => (
              <li key={u.code}>
                <button
                  type="button"
                  className="nv-units__row"
                  data-status={u.status}
                  aria-pressed={u.code === active.code}
                  onClick={() => setSelected(u.code)}
                >
                  <span className="nv-mono">{u.code}</span>
                  <span>{formatArea(u.area)}</span>
                  <span className="nv-mono nv-units__price">
                    {u.status === "sold" ? "Sold" : formatPrice(u.price)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="nv-unit">
          <img
            className="nv-unit__img"
            src="assets/img/residence-interior.webp"
            alt="Living room with oak panelling, a cream sofa and floor-to-ceiling windows over the city at dusk"
            width={1600}
            height={895}
            loading="lazy"
          />
          <div className="nv-unit__card" aria-live="polite">
            <div className="nv-unit__top">
              <p className="nv-mono nv-unit__code">{active.code}</p>
              <p className="nv-unit__status" data-status={active.status}>{STATUS_LABEL[active.status]}</p>
            </div>
            <p className="nv-unit__title">{active.type}, {active.facing}</p>
            <dl className="nv-specs">
              <div><dt>Sq ft</dt><dd>{active.area.toLocaleString("en-IN")}</dd></div>
              <div><dt>Beds</dt><dd>{active.beds}</dd></div>
              <div><dt>Baths</dt><dd>{active.baths}</dd></div>
              <div><dt>Floor</dt><dd>{active.floor}</dd></div>
            </dl>
            <div className="nv-unit__foot">
              <div>
                <p className="nv-unit__price-label">Price</p>
                <p className="nv-unit__price">{active.status === "sold" ? "Sold" : formatPrice(active.price)}</p>
              </div>
              <button
                type="button"
                className="nv-cta-unit"
                disabled={active.status === "sold"}
                onClick={() => onBook(active.code)}
              >
                <img src="assets/icons/key.png" alt="" width={20} height={20} />
                <span>Book a visit</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
