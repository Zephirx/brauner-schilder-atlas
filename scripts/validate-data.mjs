// Prüft data/schilder.json vor dem Build: Pflichtfelder, eindeutige Slugs/IDs, Koordinaten in Deutschland.
// Aufruf: npm run validate-data   (läuft automatisch vor `npm run build`)
import fs from "node:fs";

const BL = ["Baden-Württemberg","Bayern","Berlin","Brandenburg","Bremen","Hamburg","Hessen","Mecklenburg-Vorpommern","Niedersachsen","Nordrhein-Westfalen","Rheinland-Pfalz","Saarland","Sachsen","Sachsen-Anhalt","Schleswig-Holstein","Thüringen"];
const daten = JSON.parse(fs.readFileSync(new URL("../data/schilder.json", import.meta.url), "utf8"));
const fehler = [];
const slugs = new Set(), ids = new Set();

for (const [i, s] of daten.entries()) {
  const p = `#${i} (${s.slug ?? "?"})`;
  for (const k of ["id","slug","title","schildText","autobahn","richtung","abschnitt","bundesland","ort","kategorie","beschreibung"])
    if (typeof s[k] !== "string" || !s[k].trim()) fehler.push(`${p}: Feld "${k}" fehlt/leer`);
  if (typeof s.placeholder !== "boolean") fehler.push(`${p}: "placeholder" muss true/false sein`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug ?? "")) fehler.push(`${p}: Slug nur a-z, 0-9 und Bindestriche`);
  if (slugs.has(s.slug)) fehler.push(`${p}: Slug doppelt`); slugs.add(s.slug);
  if (ids.has(s.id)) fehler.push(`${p}: ID doppelt`); ids.add(s.id);
  if (!/^A\d{1,3}$/.test(s.autobahn ?? "")) fehler.push(`${p}: Autobahn im Format "A7"`);
  if (!BL.includes(s.bundesland)) fehler.push(`${p}: unbekanntes Bundesland "${s.bundesland}"`);
  const k = s.koordinaten ?? {};
  if (!(k.lat >= 47.2 && k.lat <= 55.1 && k.lng >= 5.8 && k.lng <= 15.1)) fehler.push(`${p}: Koordinaten außerhalb Deutschlands`);
  const b = s.abstecher?.bewertung;
  if (b !== null && !(Number.isInteger(b) && b >= 1 && b <= 5)) fehler.push(`${p}: abstecher.bewertung 1–5 oder null`);
  if (s.foto) {
    for (const f of ["src","alt","urheber","lizenz"]) if (!s.foto[f]) fehler.push(`${p}: foto.${f} fehlt (Bildrechte dokumentieren!)`);
    if (s.foto.src && !fs.existsSync(new URL(`../public${s.foto.src}`, import.meta.url))) fehler.push(`${p}: Datei public${s.foto.src} nicht gefunden`);
  }
}

if (fehler.length) { console.error(`✗ ${fehler.length} Fehler in data/schilder.json:\n  ` + fehler.join("\n  ")); process.exit(1); }
console.log(`✓ ${daten.length} Schilder geprüft (${daten.filter((s) => s.placeholder).length} Platzhalter).`);
