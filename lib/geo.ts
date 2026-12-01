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
  let best = { abstandKm: Infinity, entlangKm: 0, segment: 0 };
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
    if (d < best.abstandKm) best = { abstandKm: d, entlangKm: kumuliert + t * segLen, segment: i };
    kumuliert += segLen;
  }
  return { ...best, gesamtKm: kumuliert };
}

export const DE_BOUNDS: [[number, number], [number, number]] = [[5.8, 47.2], [15.1, 55.1]];

/** Kurs (0° = Nord, 90° = Ost) zwischen zwei Punkten */
export function kurs(a: LngLat, b: LngLat) {
  const y = Math.sin(rad(b[0] - a[0])) * Math.cos(rad(b[1]));
  const x = Math.cos(rad(a[1])) * Math.sin(rad(b[1])) - Math.sin(rad(a[1])) * Math.cos(rad(b[1])) * Math.cos(rad(b[0] - a[0]));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/** Fahrtrichtung der Route rund um ein Segment (über ca. ±fensterKm geglättet) */
export function routenKurs(linie: LngLat[], segment: number, fensterKm = 3) {
  const weit = (dir: 1 | -1) => {
    let i = segment, km = 0;
    while (i + dir >= 0 && i + dir < linie.length && km < fensterKm) {
      km += distanzKm({ lng: linie[i][0], lat: linie[i][1] }, { lng: linie[i + dir][0], lat: linie[i + dir][1] });
      i += dir;
    }
    return i;
  };
  return kurs(linie[weit(-1)], linie[weit(1)]);
}

const HIMMEL: Record<string, number> = {
  Norden: 0, Nordosten: 45, Osten: 90, Südosten: 135, Süden: 180, Südwesten: 225, Westen: 270, Nordwesten: 315,
};
export const himmelsrichtungGrad = (r: string) => HIMMEL[r] ?? null;
export const winkelDiff = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
