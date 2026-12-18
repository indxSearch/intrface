// The near filter's drawing (30 Nov 2026): the circle the filter takes in, the point it is measured
// from, and the results on the page as squares, those inside in the ink. Under it the land and the
// water: the page's own outline if it gives one, else (15 Dec 2026) Natural Earth's coast and lakes at
// 1:50m, public domain, loaded the first time a map is drawn. No other service's map, no requests
// beyond the package's own file. `outline={false}` leaves the drawing without either. Web Mercator.
import React, { useEffect, useState } from 'react';
import { useSearchContext } from '../context/SearchContext';
import { circleView, distanceKm, pointOf } from '../core/geo';

/** An area's silhouette: the water as rings of [latitude, longitude], and places to name. A ring
 *  inside another is a hole in it (an island in the sea, 15 Dec 2026). */
export interface NearOutline {
  water?: [number, number][][];
  labels?: { text: string; latitude: number; longitude: number }[];
}

export interface NearMapClasses { root?: string; dot?: string; dotIn?: string; ring?: string; point?: string; water?: string; label?: string }

const W = 240, H = 160;

/** Natural Earth's land and lakes: each ring [south, west, north, east, lat, lon, lat, lon, ...]. */
type WorldRing = number[];
let world: Promise<WorldRing[]> | null = null;
const loadWorld = () => (world ??= import('../core/world-outline.json').then(m => (m.default ?? m) as unknown as WorldRing[])
  .catch(e => { world = null; throw e; }));

function useWorld(wanted: boolean): WorldRing[] | null {
  const [rings, setRings] = useState<WorldRing[] | null>(null);
  useEffect(() => {
    if (!wanted || rings) return;
    let live = true;
    loadWorld().then(r => { if (live) setRings(r); }, () => { /* no map: the circle alone */ });
    return () => { live = false; };
  }, [wanted, rings]);
  return rings;
}

export function NearMap({ field, outline, classes }: { field: string; outline?: NearOutline | false; classes: NearMapClasses }) {
  const { state: { positionFilters, results } } = useSearchContext();
  const held = positionFilters?.[field];
  const worldRings = useWorld(!!held && outline === undefined);
  if (!held) return null;
  const view = circleView(held, held.meters, W, H);
  const centre = view.at(held);
  const xy = (la: number, lo: number) => { const a = view.at({ latitude: la, longitude: lo }); return `${a.x.toFixed(1)},${a.y.toFixed(1)}`; };

  // The water as one path, filled even-odd. The page's outline: its rings are water, a ring inside
  // another a hole. The default: the view is water, the land rings holes in it, a lake inside the
  // land water again; only the rings whose box meets the view are drawn.
  let water: string | null = null;
  if (outline && outline.water?.length) {
    water = outline.water.map(ring => ring.map(([la, lo], j) => `${j ? 'L' : 'M'}${xy(la, lo)}`).join(' ') + ' Z').join(' ');
  } else if (outline === undefined && worldRings) {
    const b = view.bounds;
    const parts = [`M-2,-2 L${W + 2},-2 L${W + 2},${H + 2} L-2,${H + 2} Z`];
    for (const r of worldRings) {
      if (r[0] > b.north || r[2] < b.south || r[1] > b.east || r[3] < b.west) continue;
      let d = '';
      for (let i = 4; i < r.length; i += 2) d += `${i > 4 ? 'L' : 'M'}${xy(r[i], r[i + 1])} `;
      parts.push(d + 'Z');
    }
    water = parts.join(' ');
  }

  const dots = (results ?? []).map((r, i) => {
    const p = pointOf(r.document, field);
    if (!p) return null;
    const at = view.at(p);
    if (at.x < -4 || at.y < -4 || at.x > W + 4 || at.y > H + 4) return null;
    return { key: String(r.key ?? r.documentKey ?? i), ...at, inside: distanceKm(held, p) * 1000 <= held.meters };
  }).filter(Boolean) as { key: string; x: number; y: number; inside: boolean }[];
  return (
    <div data-slot="near-map" className={classes.root}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Within ${held.meters / 1000} km of ${held.label ?? 'the point'}`}>
        {water && <path className={classes.water} fillRule="evenodd" d={water} />}
        {outline && outline.labels?.map(l => { const a = view.at(l); return <text key={l.text} x={a.x} y={a.y} textAnchor="middle" className={classes.label}>{l.text}</text>; })}
        <circle cx={centre.x} cy={centre.y} r={view.radius} className={classes.ring} />
        {/* Squares, as systm draws a point: no rounding. */}
        {dots.map(d => <rect key={d.key} x={d.x - 2.5} y={d.y - 2.5} width={5} height={5} className={d.inside ? classes.dotIn : classes.dot} />)}
        <rect x={centre.x - 3.5} y={centre.y - 3.5} width={7} height={7} className={classes.point} />
      </svg>
    </div>
  );
}
