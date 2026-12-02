// Ergänzt Fotos für Einträge, die über den Wikipedia-Artikel kein Bild bekommen haben:
// Commons-Dateien mit Koordinaten in der Nähe des Ziels (geosearch), deren Dateiname ein
// kennzeichnendes Wort aus Titel oder Ort enthält. Urheber und Lizenz kommen wie in bilder.mjs
// aus den Commons-Metadaten; nur freie Lizenzen und Fotos ab 800 px Breite.
// Regionen (Hinweis „Ziel ist eine Region“) werden übersprungen – ein Punktfoto wäre dort Zufall.
// Aufruf: NODE_USE_ENV_PROXY=1 node scripts/import/bilder-geo.mjs [--radius 600] [--trocken] [--nur bsa-1,bsa-2]
// Empfehlung: erst --trocken, die Vorschläge sichten und dann nur die passenden mit --nur übernehmen.
import { holen, lesen, schreiben } from "./lib.mjs";

const i = process.argv.indexOf("--radius");
const RADIUS = i > 0 ? Number(process.argv[i + 1]) : 600;
const TROCKEN = process.argv.includes("--trocken");
const schilder = lesen("data/schilder.json");
const n = process.argv.indexOf("--nur");
const NUR = n > 0 ? new Set(process.argv[n + 1].split(",")) : null;

const FREI = /^(CC0|Public domain|PD|CC BY(-SA)? \d\.\d( [a-z]{2})?|FAL|GFDL( \d\.\d)?|Attribution|Copyrighted free use)$/i;
const KEIN_FOTO = /wappen|coat[ _]of[ _]arms|logo|karte|\bmap\b|locator|lageplan|flagge|flag[ _]of|siegel|plan\b|grundriss|schild|sign/i;
const text = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");
const STOPP = new Set(["historische", "historischer", "historisches", "altstadt", "stadtkern", "ortskern", "museum", "kirche", "schloss", "burg", "kloster", "naturpark", "park", "stadt", "der", "die", "das", "und", "am", "an", "im", "in", "zu", "zum", "zur", "von", "bad", "sankt", "kurort", "anerkannter", "welterbe", "unesco", "weltkulturerbe", "deutsches", "deutsche"]);
const woerter = (s) => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 5 && !STOPP.has(w));

const offen = schilder.filter((s) => !s.bild && !/Region/.test(s.hinweis ?? "") && (!NUR || NUR.has(s.id)));
console.log(`${offen.length} Einträge ohne Bild (ohne Regionen)`);

let gesetzt = 0;
const ohne = [];
for (const s of offen) {
  const z = s.koordinaten_ziel;
  const r = await holen(`https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&list=geosearch&gsnamespace=6&gslimit=50&gsradius=${RADIUS}&gscoord=${z.lat}|${z.lng}`);
  const kennw = [...new Set([...woerter(s.titel), ...woerter(s.ort ?? "")])];
  const treffer = (r.query?.geosearch ?? [])
    .map((g) => ({ datei: g.title.replace(/^File:/, ""), dist: g.dist }))
    .filter((g) => /\.(jpe?g|png|webp)$/i.test(g.datei) && !KEIN_FOTO.test(g.datei) && kennw.some((w) => norm(g.datei).includes(w)))
    .slice(0, 8);
  if (!treffer.length) { ohne.push(`${s.id} ${s.titel}`); continue; }
  const m = await holen("https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1600&iiextmetadatalanguage=de&titles=" +
    encodeURIComponent(treffer.map((t) => `File:${t.datei}`).join("|")));
  const info = new Map(m.query.pages.map((p) => [p.title.replace(/^File:/, ""), p.imageinfo?.[0]]));
  let bild = null;
  for (const t of treffer) {
    const ii = info.get(t.datei.replace(/_/g, " ")) ?? info.get(t.datei);
    if (!ii) continue;
    const x = ii.extmetadata ?? {};
    const urheber = (text(x.Artist?.value) || text(x.Credit?.value) || "").replace(/\S+@\S+/g, "").trim();
    const lizenz = text(x.LicenseShortName?.value);
    const src = String(ii.thumburl ?? ii.url).replace(/^https:\/\/thumb\.wikimedia\.org\//, "https://upload.wikimedia.org/").split("?")[0];
    if (!/^image\/(jpeg|png|webp)$/.test(ii.mime) || ii.width < 800 || !urheber || !lizenz || !FREI.test(lizenz)) continue;
    if (!src.startsWith("https://upload.wikimedia.org/") || !ii.descriptionurl?.startsWith("https://commons.wikimedia.org/")) continue;
    bild = { src, seite: ii.descriptionurl, urheber: urheber.slice(0, 200), lizenz };
    const lu = x.LicenseUrl?.value ?? (/^CC0/i.test(lizenz) ? "https://creativecommons.org/publicdomain/zero/1.0/" : null);
    if (lu) bild.lizenz_url = lu.replace(/^http:/, "https:");
    bild.alt = `Foto: ${s.titel} (${t.datei.replace(/\.[a-z]+$/i, "").replace(/[_-]+/g, " ").trim()})`;
    console.log(`  ${s.id} ${s.titel} ← ${t.datei} (${Math.round(t.dist)} m, ${lizenz})`);
    break;
  }
  if (bild) { s.bild = bild; gesetzt++; } else ohne.push(`${s.id} ${s.titel}`);
}
if (!TROCKEN) schreiben("data/schilder.json", schilder);
console.log(`✓ ${gesetzt} Fotos ergänzt${TROCKEN ? " (Trockenlauf, nichts geschrieben)" : ""}; ohne passendes Foto: ${ohne.length}`);
