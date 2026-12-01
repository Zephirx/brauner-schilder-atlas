export type LngLat = [number, number];
export type LatLng = { lat: number; lng: number };

const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

export function distanzKm(a: LatLng, b: LatLng) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Projiziert einen Punkt auf eine Linie (GeoJSON-Reihenfolge [lng, lat]).
 * Liefert den kleinsten Abstand in km und die Strecke entlang der Linie bis zum Lotfußpunkt.
 * Lokal äquirektangulär genähert – für Korridore von wenigen Kilometern völlig ausreichend.
 */
export function projiziereAufLinie(p: LatLng, linie: LngLat[]) {
  let best = { abstandKm: Infinity, entlangKm: 0 };
  let kumuliert = 0;
  for (let i = 0; i < linie.length - 1; i++) {
    const [ax, ay] = linie[i];
    const [bx, by] = linie[i + 1];
    const kx = Math.cos(rad((ay + by) / 2)) * 111.32;
    const ky = 110.57;
    const ABx = (bx - ax) * kx, ABy = (by - ay) * ky;
    const APx = (p.lng - ax) * kx, APy = (p.lat - ay) * ky;
    const len2 = ABx * ABx + ABy * ABy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, (APx * ABx + APy * ABy) / len2));
    const dx = APx - t * ABx, dy = APy - t * ABy;
    const d = Math.sqrt(dx * dx + dy * dy);
    const segLen = Math.sqrt(len2);
    if (d < best.abstandKm) best = { abstandKm: d, entlangKm: kumuliert + t * segLen };
    kumuliert += segLen;
  }
  return { ...best, gesamtKm: kumuliert };
}

export const DE_BOUNDS: [[number, number], [number, number]] = [[5.8, 47.2], [15.1, 55.1]];
