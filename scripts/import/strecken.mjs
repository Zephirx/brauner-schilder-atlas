// Ermittelt den Streckenverlauf einer Autobahn als Linienzug (OSRM-Route über Wegpunkte auf der Autobahn).
// Dient dazu, die ungefähre Tafelposition (nächster Autobahnpunkt zum Ziel) und die Abstecher-Strecke zu schätzen.
// Routendaten: OSRM-Demo-Server, Daten © OpenStreetMap-Mitwirkende (ODbL).
import { holen, lesen, schreiben, distKm } from "./lib.mjs";

/** Wegpunkte [lat, lng] je Autobahnabschnitt – so gewählt, dass die schnellste Route der Autobahn folgt */
export const WEGPUNKTE = {
  A95: [[[48.10, 11.49], [47.62, 11.17]]],
  A11: [[[52.625, 13.47], [52.90, 13.78], [53.15, 14.05], [53.35, 14.38]]],
  A27: [[[52.82, 9.63], [53.10, 8.90], [53.55, 8.62], [53.82, 8.74]]],
  A10: [[[52.355, 13.535], [52.305, 13.30], [52.325, 13.05], [52.42, 12.92], [52.59897, 12.96974], [52.70561, 13.10387], [52.69975, 13.26046], [52.66512, 13.40711], [52.60431, 13.60085], [52.4813, 13.75482], [52.34, 13.80], [52.36, 13.56]]],
  A19: [[[54.07, 12.17], [53.17, 12.47]]],
  A46: [
    [[51.05, 6.12], [51.18, 6.66]],
    [[51.18, 6.80], [51.26, 7.15], [51.36, 7.42]],
    [[51.40, 7.53], [51.40, 7.75]],
    [[51.41, 7.76], [51.38, 8.40]],
  ],
  A36: [[[52.20, 10.55], [51.95, 10.58], [51.86, 10.80], [51.80, 11.12], [51.78, 11.55]]],
  A70: [[[50.04, 10.15], [49.97, 11.55]]],
  A96: [[[47.58, 9.75], [48.12, 11.45]]],
  A31: [[[53.38, 7.25], [51.56, 6.95]]],
  A13: [[[52.36, 13.56], [51.12, 13.68]]],
  A44: [
    [[50.72, 6.12], [51.29, 6.80], [51.335, 7.08]],
    [[51.52, 7.70], [51.31, 9.40]],
    [[51.30, 9.52], [51.19, 9.75]],
  ],
  A24: [[[53.556, 10.10], [52.717, 12.978]]],
  A45: [[[51.47, 7.45], [51.36, 7.45], [51.22, 7.60], [51.03, 7.85], [50.87, 8.03], [50.75, 8.20], [50.57, 8.50], [50.50, 8.68], [50.30, 8.85], [50.13, 8.95], [50.02, 9.05]]],
  A61: [[[51.36, 6.20], [51.18, 6.42], [50.85, 6.75], [50.62, 7.00], [50.38, 7.48], [50.05, 7.62], [49.93, 7.88], [49.75, 8.12], [49.60, 8.30], [49.48, 8.38], [49.32, 8.55]]],
  A73: [[[50.60, 10.72], [50.50, 10.78], [50.43, 10.90], [50.27, 10.95], [50.15, 11.05], [49.92, 10.90], [49.72, 11.03], [49.58, 11.00], [49.45, 11.03], [49.40, 11.10], [49.37, 11.20]]],
  A38: [[[51.42, 9.93], [51.38, 10.13], [51.38, 10.33], [51.47, 10.80], [51.47, 11.30], [51.40, 11.65], [51.33, 11.95], [51.30, 12.30]]],
  A72: [[[50.40, 11.88], [50.50, 12.13], [50.62, 12.30], [50.72, 12.45], [50.80, 12.80], [50.88, 12.88], [51.00, 12.72], [51.12, 12.50], [51.25, 12.40]]],
  A71: [[[51.47, 11.30], [51.35, 11.22], [51.16, 11.10], [50.98, 10.97], [50.83, 10.95], [50.68, 10.90], [50.62, 10.70], [50.55, 10.42], [50.42, 10.31], [50.33, 10.20], [50.05, 10.20]]],
  A14: [
    [[51.32, 12.45], [51.45, 12.00], [51.55, 11.80], [51.85, 11.62], [52.05, 11.55], [52.10, 11.45]],
    [[51.32, 12.45], [51.25, 12.70], [51.13, 13.20], [51.05, 13.60]],
    [[52.40, 11.80], [52.60, 11.85], [52.85, 11.80], [53.05, 11.55], [53.35, 11.45], [53.62, 11.53], [53.87, 11.50]],
  ],
  A93: [
    [[50.30, 11.93], [49.98, 12.08], [49.67, 12.17], [49.40, 12.15], [49.03, 12.08], [48.80, 11.85], [48.64, 11.78], [48.57, 11.58]],
    [[47.86, 12.12], [47.60, 12.18]],
  ],
  A81: [[[49.77, 9.86], [49.62, 9.68], [49.35, 9.40], [49.15, 9.30], [48.90, 9.18], [48.80, 9.03], [48.62, 8.92], [48.17, 8.62], [48.03, 8.55], [47.85, 8.77], [47.77, 8.83]]],
  A20: [[[53.95, 10.27], [53.83, 10.62], [53.86, 11.47], [54.02, 12.15], [54.02, 12.75], [54.07, 13.10], [53.90, 13.32], [53.70, 13.27], [53.58, 13.55], [53.48, 13.80], [53.45, 13.97], [53.22, 13.93]]],
  A2: [[[51.53, 6.90], [51.55, 7.45], [51.98, 8.50], [52.38, 9.80], [52.27, 10.55], [52.13, 11.60], [52.40, 12.45], [52.40, 12.95]]],
  A5: [[[50.84, 9.68], [50.60, 9.10], [50.40, 8.75], [50.13, 8.60], [49.87, 8.62], [49.45, 8.62], [49.03, 8.45], [48.45, 7.90], [47.95, 7.70], [47.59, 7.60]]],
  A6: [[[49.21, 6.98], [49.45, 7.75], [49.47, 8.55], [49.17, 9.22], [49.15, 10.07], [49.38, 11.00], [49.43, 11.85], [49.65, 12.55]]],
  A8: [
    [[49.47, 6.38], [49.33, 6.75], [49.30, 7.15], [49.25, 7.37], [49.21, 7.60]],
    [[48.98, 8.43], [48.87, 8.70], [48.72, 9.10], [48.62, 9.60], [48.40, 10.05], [48.36, 10.88], [48.20, 11.40], [47.85, 12.10], [47.79, 12.93]],
  ],
  A3: [[[51.87, 6.17], [51.53, 6.86], [50.95, 7.06], [50.40, 7.60], [50.05, 8.60], [49.77, 9.95], [49.45, 11.10], [49.03, 12.10], [48.42, 13.43]]],
  A1: [
    [[54.37, 11.00], [53.86, 10.66], [53.56, 10.10], [53.07, 8.80], [52.28, 8.05], [51.97, 7.63], [51.37, 7.47], [50.93, 6.92], [50.47, 6.67]],
    [[50.21, 6.82], [49.75, 6.66], [49.27, 6.99]],
  ],
  A7: [[[54.805, 9.330], [53.55, 9.92], [51.53, 9.88], [50.55, 9.70], [49.30, 10.30], [47.565, 10.66]]],
  A9: [[[52.33, 13.03], [51.35, 12.20], [50.30, 11.85], [49.40, 11.25], [48.19, 11.62]]],
  A4: [
    [[50.785, 6.010], [50.89, 6.55], [50.96, 7.10], [50.98, 7.60], [50.995, 7.97]],
    [[50.86, 9.58], [50.98, 10.05], [50.97, 10.70], [50.94, 11.40], [50.88, 12.10], [50.86, 12.75], [51.06, 13.65], [51.15, 14.40], [51.14, 14.98]],
  ],
};

export async function strecke(autobahn) {
  const pfad = `data/import/cache/strecken/${autobahn}.json`;
  const vorhanden = lesen(pfad, null);
  if (vorhanden) return vorhanden;
  const abschnitte = [];
  for (const wp of WEGPUNKTE[autobahn] ?? []) {
    const coords = wp.map(([lat, lng]) => `${lng},${lat}`).join(";");
    const r = await holen(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=false&steps=true&geometries=geojson`, { pause: 1500 });
    // nur Routenschritte übernehmen, deren Straßennummer die Autobahn enthält (z. B. „A 7“, „A 7;E 45“)
    const nr = autobahn.slice(1);
    const re = new RegExp(`(^|[;, ])A ?${nr}($|[;, ])`);
    // Schritte ohne Straßennummer zwischen zwei passenden Schritten (Lücken in den OSM-Daten) werden mitgenommen
    const schritte = r.routes[0].legs.flatMap((leg) => leg.steps);
    const passt = schritte.map((st) => re.test(st.ref ?? ""));
    const erster = passt.indexOf(true), letzter = passt.lastIndexOf(true);
    const punkte = [];
    for (const [i, st] of schritte.entries()) {
      if (!passt[i] && !(i > erster && i < letzter && !(st.ref ?? "").trim())) continue;
      for (const [lng, lat] of st.geometry.coordinates) punkte.push([Math.round(lat * 1e5) / 1e5, Math.round(lng * 1e5) / 1e5]);
    }
    abschnitte.push(punkte);
  }
  const daten = { autobahn, quelle: "OSRM-Demo-Server, Daten © OpenStreetMap-Mitwirkende (ODbL)", abschnitte };
  schreiben(pfad, daten);
  return daten;
}

/** nächster Punkt des Linienzugs (auf den Stützpunkten) zu p */
export function naechsterPunkt(str, p) {
  let best = null;
  for (const a of str.abschnitte) for (const [lat, lng] of a) {
    const d = distKm(p, { lat, lng });
    if (!best || d < best.d) best = { d, lat, lng };
  }
  return best;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const schilder = lesen("data/schilder.json");
  for (const ab of process.argv.slice(2)) {
    const s = await strecke(ab);
    console.log(`✓ ${ab}: ${s.abschnitte.map((a) => a.length).join(" + ")} Stützpunkte`);
    for (const x of schilder.filter((x) => x.autobahn === ab)) {
      const n = naechsterPunkt(s, x.koordinaten_schild);
      console.log(`  ${x.titel.padEnd(45)} Tafelpunkt ${n.d.toFixed(1)} km neben der Route, Ziel ${naechsterPunkt(s, x.koordinaten_ziel).d.toFixed(1)} km`);
    }
  }
}
