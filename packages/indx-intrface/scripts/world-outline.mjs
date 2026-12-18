// The near filter's default map (15 Dec 2026): Natural Earth's land and lakes (public domain,
// naturalearthdata.com) as the rings src/core/world-outline.json holds, each [south, west, north, east]
// then its points as latitude, longitude, flat, to three decimals (about 100 m). NearMap draws the view
// as water, the land as holes in it and the lakes as water again, filled even-odd.
//
//   node scripts/world-outline.mjs <ne_50m_land.geojson> <ne_50m_lakes.geojson>
//
// The GeoJSON is from github.com/nvkelso/natural-earth-vector (geojson/). 1:50m: a coast to a few
// kilometres, which reads at 25 to 50 km; a page wanting more passes its own `outline`.
import { readFileSync, writeFileSync } from 'node:fs';

const rings = [];
for (const file of process.argv.slice(2)) {
  for (const f of JSON.parse(readFileSync(file, 'utf8')).features) {
    const g = f.geometry;
    const polygons = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const polygon of polygons) for (const ring of polygon) {
      let flat = [], last = '';
      for (const [lon, lat] of ring.slice(0, -1)) {
        const la = Math.round(lat * 1000) / 1000, lo = Math.round(lon * 1000) / 1000, key = `${la},${lo}`;
        if (key !== last) flat.push(la, lo);
        last = key;
      }
      if (flat.length < 6) continue;
      const lats = flat.filter((_, i) => i % 2 === 0), lons = flat.filter((_, i) => i % 2 === 1);
      rings.push([Math.min(...lats), Math.min(...lons), Math.max(...lats), Math.max(...lons), ...flat]);
    }
  }
}
const out = new URL('../src/core/world-outline.json', import.meta.url);
writeFileSync(out, JSON.stringify(rings));
console.log(`${rings.length} rings, ${rings.reduce((n, r) => n + (r.length - 4) / 2, 0)} points, ${(readFileSync(out).length / 1e6).toFixed(2)} MB`);
