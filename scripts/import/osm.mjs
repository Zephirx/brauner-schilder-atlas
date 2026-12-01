// Holt aus OpenStreetMap (Overpass API):
//   1. Unterrichtungstafeln: Knoten/Wege mit traffic_sign~"DE:386.3"
//   2. Anschlussstellen: highway=motorway_junction an Autobahnen (Name, Nummer, Lage)
// und schreibt sie nach data/import/osm.json.
// Daten © OpenStreetMap-Mitwirkende, Lizenz ODbL 1.0 (https://opendatacommons.org/licenses/odbl/) –
// abgeleitete Daten müssen mit „© OpenStreetMap-Mitwirkende, ODbL“ gekennzeichnet werden.
// Aufruf: NODE_USE_ENV_PROXY=1 node scripts/import/osm.mjs [--endpoint https://…/api/interpreter]
import { holen, schreiben, lesen } from "./lib.mjs";

const i = process.argv.indexOf("--endpoint");
const ENDPOINT = i > 0 ? process.argv[i + 1] : "https://overpass-api.de/api/interpreter";

const abfrage = (q) => holen(ENDPOINT, {
  method: "POST", body: new URLSearchParams({ data: q }), pause: 5000, versuche: 4, timeoutMs: 400000,
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
});

// Bounding Box statt Länderfläche: für die Server deutlich günstiger
const DE = "";
const BBOX = "(47.2,5.8,55.1,15.1)";

const tafelnQ = `[out:json][timeout:300];${DE}
nwr["traffic_sign"~"DE:386\\\\.3"]${BBOX};
out center tags;`;

// Anschlussstellen je Autobahn (kleine Abfragen, damit auch langsame Server antworten)
const asQ = (nr) => `[out:json][timeout:180];${DE}
way[highway=motorway][ref~"(^|;)A ?${nr}($|;)"]${BBOX}->.mw;
node(w.mw)[highway=motorway_junction];
out;`;
const AUTOBAHNEN = [...new Set(lesen("data/schilder.json", []).map((s) => s.autobahn))];

let tafelnRoh = { elements: [] };
try { tafelnRoh = await abfrage(tafelnQ); } catch (e) { console.warn(`! Tafel-Abfrage fehlgeschlagen (${e.message}) – weiter mit Anschlussstellen`); }
const tafeln = tafelnRoh.elements.map((e) => ({
  osm: `${e.type}/${e.id}`,
  lat: e.lat ?? e.center?.lat, lng: e.lon ?? e.center?.lon,
  traffic_sign: e.tags.traffic_sign,
  text: e.tags["traffic_sign:text"] ?? e.tags.inscription ?? e.tags.description ?? e.tags.name ?? null,
  richtung: e.tags.direction ?? e.tags["traffic_sign:direction"] ?? null,
  tags: e.tags,
}));
console.log(`✓ ${tafeln.length} Tafeln (DE:386.3)`);

const anschlussstellen = [];
for (const ab of AUTOBAHNEN) {
  let r;
  try { r = await abfrage(asQ(ab.slice(1))); } catch (e) { console.warn(`  ! ${ab}: ${e.message}`); continue; }
  for (const e of r.elements) {
    const vorhanden = anschlussstellen.find((a) => a.osm === `node/${e.id}`);
    if (vorhanden) { if (!vorhanden.autobahnen.includes(ab)) vorhanden.autobahnen.push(ab); continue; }
    anschlussstellen.push({ osm: `node/${e.id}`, lat: e.lat, lng: e.lon, name: e.tags?.name ?? null, nummer: e.tags?.ref ?? null, autobahnen: [ab] });
  }
  console.log(`  ${ab}: ${r.elements.length} Knoten`);
}
console.log(`✓ ${anschlussstellen.length} Anschlussstellen/Knoten`);

schreiben("data/import/osm.json", {
  abgerufen: new Date().toISOString(), endpoint: ENDPOINT,
  lizenz: "© OpenStreetMap-Mitwirkende, ODbL 1.0 (https://www.openstreetmap.org/copyright)",
  tafeln, anschlussstellen,
});
