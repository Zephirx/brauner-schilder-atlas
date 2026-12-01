// Ergänzt Fotos von Wikimedia Commons mit Urheber und Lizenz.
//  · Bildquelle: Wikidata-Eigenschaft P18 („Bild“) des verlinkten Wikipedia-Artikels,
//    ersatzweise das Seitenbild (pageimage) des Artikels
//  · Urheber, Lizenz und Lizenz-URL aus den Commons-Metadaten (extmetadata) – nichts wird geraten
//  · nur freie Lizenzen (CC0, Public Domain, CC BY, CC BY-SA); nur Fotos (JPEG/PNG/WebP, keine SVG-Grafiken)
// Schreibt in data/schilder.json (Feld „bild“, nur wenn noch leer) und data/import/kandidaten.json.
// Aufruf: NODE_USE_ENV_PROXY=1 node scripts/import/bilder.mjs [--neu]   (--neu: vorhandene Bilder neu bestimmen)
import { holen, lesen, schreiben } from "./lib.mjs";

const neu = process.argv.includes("--neu");
const schilder = lesen("data/schilder.json");
const kand = lesen("data/import/kandidaten.json");
const abgleich = new Map(lesen("data/import/abgleich.json").eintraege.map((e) => [e.id, e]));
const cache = lesen("data/import/cache/artikel.json", {});
const bildCache = lesen("data/import/cache/bilder.json", {});

// freie Lizenzen laut Commons-Kurzname (Lizenzhinweis mit Link wird unter dem Bild angezeigt)
const FREI = /^(CC0|Public domain|PD|CC BY(-SA)? \d\.\d( [a-z]{2})?|FAL|GFDL( \d\.\d)?|Attribution|Copyrighted free use)$/i;
const text = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** Einzelentscheidungen: Artikel, dessen Bild (P18 bzw. Seitenbild) besser zum Ziel passt als das des automatisch gewählten Artikels */
const ARTIKEL = {
  "bsa-004": "Hamburger Sternwarte",
  "bsa-016": "Historisches Rathaus Münster",
  "bsa-021": "Wormser Dom",
  "bsa-028": "Ludwigskirche (Saarbrücken)",
  "bsa-044": "Neues Schloss Herrenchiemsee",
  "bsa-047": "Markgräfliches Opernhaus",
  "bsa-054": "Arche Nebra",
};
/** Einzelentscheidungen: konkrete Commons-Datei (nach Sichtung; Artikelbild fehlte, zeigte anderes Motiv oder hatte keine Urheberangabe) */
const DATEI = {
  "bsa-004": "Main building at Hamburg Obsrevatory 01.jpg",
  "bsa-021": "Wormser Dom Westchor.jpg",
  "bsa-054": "Arche Nebra 2015-05-11.jpg",
};
const KEIN_FOTO = /wappen|coat[ _]of[ _]arms|logo|karte|\bmap\b|locator|lageplan|flagge|flag[ _]of|siegel/i;

// ---- Dateinamen bestimmen ----
const datei = new Map(); // key -> { datei, artikel }
const artikelOhneP18 = new Set();
for (const s of schilder) {
  if (s.bild && !neu) continue;
  const e = abgleich.get(s.id);
  if (DATEI[s.id]) { datei.set(`s:${s.id}`, { datei: DATEI[s.id], artikel: null, fest: true }); continue; }
  if (ARTIKEL[s.id]) { datei.set(`s:${s.id}`, { datei: null, artikel: ARTIKEL[s.id] }); artikelOhneP18.add(ARTIKEL[s.id]); continue; }
  const art = e?.wikipedia?.artikel ?? s.quellen.map((q) => q.url.match(/de\.wikipedia\.org\/wiki\/(.+)$/)?.[1]).filter(Boolean).map((t) => decodeURIComponent(t).replace(/_/g, " ")).find((t) => !t.startsWith("Liste"));
  const p18 = e?.wikipedia?.bild ?? (art && cache[art]?.wd?.p18);
  datei.set(`s:${s.id}`, { datei: p18 ?? null, artikel: art ?? null });
  if (!p18 && art) artikelOhneP18.add(art);
}
for (const k of kand.kandidaten) {
  if (k.bild && !neu) continue;
  datei.set(`k:${k.autobahn}/${k.slug}`, { datei: k.bild_datei, artikel: k.artikel?.titel ?? null });
  if (!k.bild_datei && k.artikel) artikelOhneP18.add(k.artikel.titel);
}

// Bild (P18) der Artikel aus ARTIKEL über Wikidata
for (const titel of Object.values(ARTIKEL)) {
  const r = await holen(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&sites=dewiki&normalize=1&titles=${encodeURIComponent(titel)}`);
  const e = Object.values(r.entities ?? {})[0];
  const p18 = e?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
  if (p18) for (const v of datei.values()) if (v.artikel === titel && !v.fest) v.datei = p18;
}

// Seitenbild der Artikel ohne P18
const pageimage = {};
const ohne = [...artikelOhneP18];
for (let i = 0; i < ohne.length; i += 50) {
  const r = await holen("https://de.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageimages&piprop=name&titles=" + encodeURIComponent(ohne.slice(i, i + 50).join("|")));
  for (const p of r.query.pages) if (p.pageimage) pageimage[p.title] = p.pageimage;
}
for (const v of datei.values()) if (!v.datei && v.artikel && pageimage[v.artikel]) v.datei = pageimage[v.artikel].replace(/_/g, " ");

// ---- Commons-Metadaten ----
const dateien = [...new Set([...datei.values()].map((v) => v.datei).filter((d) => d && !(d in bildCache)))];
console.log(`Commons: ${dateien.length} Dateien abzurufen`);
for (let i = 0; i < dateien.length; i += 50) {
  const teil = dateien.slice(i, i + 50);
  const r = await holen("https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1600&iiextmetadatalanguage=de&titles=" +
    encodeURIComponent(teil.map((d) => `File:${d}`).join("|")));
  const norm = new Map((r.query.normalized ?? []).map((x) => [x.to, x.from]));
  for (const p of r.query.pages) {
    const name = (norm.get(p.title) ?? p.title).replace(/^File:/, "");
    const ii = p.imageinfo?.[0];
    if (!ii) { bildCache[name] = { fehlt: true }; continue; }
    const m = ii.extmetadata ?? {};
    bildCache[name] = {
      mime: ii.mime, breite: ii.width, hoehe: ii.height,
      // Commons liefert Vorschaubilder teils über thumb.wikimedia.org mit Tracking-Parametern –
      // wir verwenden den gleichwertigen Pfad auf upload.wikimedia.org ohne Parameter
      src: String(ii.thumburl ?? ii.url).replace(/^https:\/\/thumb\.wikimedia\.org\//, "https://upload.wikimedia.org/").split("?")[0],
      seite: ii.descriptionurl,
      urheber: (text(m.Artist?.value) || text(m.Credit?.value) || "")
        .replace(/^Die Autorenschaft wurde nicht in einer maschinell lesbaren Form angegeben\. Es wird (.+?) als Autor angenommen.*$/, "$1")
        .replace(/^Autor\/-in unbekannt\s*/, "").replace(/\S+@\S+|\S+ at gmail\.com/g, "").replace(/\s*\(\s*(talk|Diskussion|contribs?|Beiträge)\s*\)/gi, "").trim() || null,
      lizenz: text(m.LicenseShortName?.value) || null,
      lizenz_url: m.LicenseUrl?.value ?? null,
      beschreibung: text(m.ImageDescription?.value).slice(0, 300) || null,
      einschraenkungen: text(m.Restrictions?.value) || null,
    };
  }
  for (const d of teil) bildCache[d] ??= { fehlt: true };
  process.stdout.write(`\r  ${Math.min(i + 50, dateien.length)}/${dateien.length}`);
}
if (dateien.length) console.log();
schreiben("data/import/cache/bilder.json", bildCache);

const geeignet = (b, d) => b && !b.fehlt && !KEIN_FOTO.test(d) && /^image\/(jpeg|png|webp)$/.test(b.mime) && b.breite >= 800 &&
  b.urheber && b.lizenz && FREI.test(b.lizenz) && b.src?.startsWith("https://upload.wikimedia.org/") && b.seite?.startsWith("https://commons.wikimedia.org/");
const lizenzUrl = (b) => b.lizenz_url ?? (/^CC0/i.test(b.lizenz) ? "https://creativecommons.org/publicdomain/zero/1.0/" : undefined);
const altText = (titel, d) => `Foto: ${titel} (${d.replace(/\.[a-z]+$/i, "").replace(/[_-]+/g, " ").trim()})`;

const zuBild = (d, titel) => {
  const b = bildCache[d];
  if (!geeignet(b, d)) return null;
  const bild = { src: b.src, seite: b.seite, urheber: b.urheber.slice(0, 200), lizenz: b.lizenz };
  const u = lizenzUrl(b); if (u) bild.lizenz_url = u.replace(/^http:/, "https:");
  bild.alt = altText(titel, d);
  return bild;
};

let nS = 0, nK = 0, ohneS = [];
for (const s of schilder) {
  const v = datei.get(`s:${s.id}`); if (!v) continue;
  const b = v.datei && zuBild(v.datei, s.titel);
  if (b) { s.bild = b; nS++; } else ohneS.push(`${s.id} ${s.titel}${v.datei ? ` (${v.datei}: ${bildCache[v.datei]?.lizenz ?? "?"}, ${bildCache[v.datei]?.mime ?? "?"})` : " (kein Bild im Artikel)"}`);
}
for (const k of kand.kandidaten) {
  const v = datei.get(`k:${k.autobahn}/${k.slug}`); if (!v) continue;
  const b = v.datei && zuBild(v.datei, k.titel_vorschlag);
  if (b) { k.bild = b; nK++; } else k.bild ??= null;
}
schreiben("data/schilder.json", schilder);
schreiben("data/import/kandidaten.json", kand);
console.log(`✓ Bilder: ${nS} Schilder, ${nK} Kandidaten`);
if (ohneS.length) console.log("  ohne geeignetes Bild:\n  · " + ohneS.join("\n  · "));
