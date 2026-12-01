// Liest die Wikipedia-Listen „Liste der Unterrichtungstafeln in Deutschland an den Autobahnen A 1xx … A 9xx“
// und schreibt jede Tafel als Datensatz nach data/import/wikipedia.json.
// Quelle: de.wikipedia.org, Texte unter CC BY-SA 4.0 – Herkunft (Seite + Revision) wird je Tafel mitgespeichert.
// Aufruf: NODE_USE_ENV_PROXY=1 node scripts/import/wikipedia.mjs
import { holen, schreiben, normAutobahn } from "./lib.mjs";

const API = "https://de.wikipedia.org/w/api.php";
const SEITEN = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `Liste der Unterrichtungstafeln in Deutschland an den Autobahnen A ${n}xx`);

/** Wikitext einer Zelle → { zeilen: [...], links: [{ziel, text}] } */
export function zelleParsen(roh) {
  let t = roh
    .replace(/<ref[^>]*\/>/g, "").replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "")
    .replace(/\{\{[^{}]*\}\}/g, "").replace(/<!--[\s\S]*?-->/g, "")
    .replace(/'''?/g, "").replace(/&nbsp;/g, " ")
    .replace(/^\s*(?:style|align|class|rowspan|colspan)="[^"]*"\s*\|/, "");
  const links = [];
  t = t.replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, ziel, text) => {
    ziel = ziel.trim();
    if (/^(Datei|File|Bild|Kategorie):/i.test(ziel)) return "";
    const anzeige = (text ?? ziel).trim();
    links.push({ ziel: ziel.replace(/_/g, " ").split("#")[0], text: anzeige });
    return anzeige;
  });
  t = t.replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, "$1").replace(/<(?!br)[^>]+>/gi, "");
  const zeilen = t.split(/<br\s*\/?>/i).map((z) => z.replace(/\s+/g, " ").trim()).filter(Boolean);
  return { zeilen, links };
}

const kmParsen = (s) => {
  const m = String(s).match(/(\d+(?:,\d+)?)/);
  return m ? Number(m[1].replace(",", ".")) : null;
};
const richtungKurz = (s) => {
  if (/gegen|entgegen/i.test(s) && /Uhrzeiger/i.test(s)) return "gegen den Uhrzeigersinn";
  if (/Uhrzeiger/i.test(s)) return "im Uhrzeigersinn";
  const m = s.match(/nach\s+(\S+)/i) ?? s.match(/Richtung\s+(\S+)/i);
  if (!m) return s.trim() || null;
  const w = m[1].replace(/[^\p{L}-]/gu, "").replace(/^(Nordost|Südost|Nordwest|Südwest)$/, "$1en");
  return `Richtung ${w}`;
};

export function seiteParsen(wikitext, titel, revid) {
  const tafeln = [], marken = [];
  let autobahn = null, richtungen = [null, null], abschnitt = 0;
  for (const zeile of wikitext.split("\n")) {
    const h = zeile.match(/^==\s*(.+?)\s*==\s*$/);
    if (h) {
      const a = /Autobahn|\bA\s?\d/.test(h[1]) ? normAutobahn(h[1].replace(/Bundesautobahn/, "")) : null;
      autobahn = a; abschnitt++; continue;
    }
    if (!autobahn) continue;
    if (/^!.*Kilometer/i.test(zeile)) {
      const teile = zeile.replace(/^!/, "").split("!!").map((s) => s.trim());
      richtungen = [richtungKurz(teile[0] ?? ""), richtungKurz(teile[2] ?? "")];
      continue;
    }
    const m = zeile.match(/^([|!])(?![-}+])(.*)$/);
    if (!m || !zeile.includes("||")) continue;
    const zellen = m[2].split("||");
    if (zellen.length < 3) continue;
    const [links, kmRoh, rechts] = zellen;
    const km = kmParsen(kmRoh);
    if (m[1] === "!") { // Markierung: Autobahnkreuz, Landesgrenze …
      marken.push({ autobahn, km_text: kmRoh.trim(), km, name: zelleParsen(links + (rechts ?? "")).zeilen.join(" ") });
      continue;
    }
    for (const [seite, roh] of [[0, links], [1, rechts]]) {
      const z = zelleParsen(roh ?? "");
      if (!z.zeilen.length) continue;
      tafeln.push({
        autobahn, richtung: richtungen[seite], km, km_text: kmRoh.trim(),
        text: z.zeilen.join(" "), zeilen: z.zeilen, links: z.links,
        quelle: { seite: titel, revid, url: `https://de.wikipedia.org/w/index.php?title=${encodeURIComponent(titel.replace(/ /g, "_"))}&oldid=${revid}` },
      });
    }
  }
  return { tafeln, marken };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const alle = [], marken = [], seiten = [];
  for (const titel of SEITEN) {
    const r = await holen(`${API}?action=parse&page=${encodeURIComponent(titel)}&prop=wikitext|revid&format=json&formatversion=2&redirects=1`);
    const { tafeln, marken: m } = seiteParsen(r.parse.wikitext, r.parse.title, r.parse.revid);
    console.log(`✓ ${r.parse.title}: ${tafeln.length} Tafeln (Rev. ${r.parse.revid})`);
    alle.push(...tafeln); marken.push(...m);
    seiten.push({ titel: r.parse.title, revid: r.parse.revid });
  }
  schreiben("data/import/wikipedia.json", {
    abgerufen: new Date().toISOString(),
    lizenz: "Daten aus der deutschsprachigen Wikipedia, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/); Autoren: siehe Versionsgeschichte der jeweiligen Seite",
    seiten, tafeln: alle, marken,
  });
  console.log(`= ${alle.length} Tafeln, ${marken.length} Markierungen → data/import/wikipedia.json`);
}
