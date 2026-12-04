// Prüft alle Quell- und Kontakt-URLs aus data/orgelpfeifen.json.
// Aufruf: npm run check-links
// Ergebnis: docs/link-bericht.md (lesbar) und docs/link-bericht.json (maschinenlesbar)
//
// Für jede URL: erreichbar? Weiterleitung wohin? HTTP-Status? Dazu Hinweise auf Einträge,
// deren Quellen alle tot sind oder deren Prüfdatum alt ist.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

type Quelle = { url: string; typ: string; datum: string | null };
type Eintrag = { slug: string; kirche: string; ort: string; status: string; geprueft_am: string; quellen: Quelle[]; kontakt_url: string | null };
type Ergebnis = {
  url: string;
  art: "ok" | "weiterleitung" | "fehler" | "nicht_erreichbar";
  status: number | null;
  ziel: string | null;
  fehler: string | null;
  ms: number;
};

const TIMEOUT_MS = 20_000;
const PARALLEL = 6;
const MAX_WEITERLEITUNGEN = 8;
const UA = "Mozilla/5.0 (compatible; PatenAtlas-Linkcheck/1.0)";
const PRUEFDATUM_WARNUNG_TAGE = 180;

const root = new URL("..", import.meta.url);
const daten: Eintrag[] = JSON.parse(readFileSync(new URL("data/orgelpfeifen.json", root), "utf8"));

async function abrufen(url: string, methode: "HEAD" | "GET") {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { method: methode, redirect: "manual", signal: ctrl.signal, headers: { "User-Agent": UA, Accept: "*/*" } });
  } finally {
    clearTimeout(t);
  }
}

async function pruefe(start: string): Promise<Ergebnis> {
  const t0 = Date.now();
  let url = start;
  let weitergeleitet = false;
  try {
    for (let i = 0; i <= MAX_WEITERLEITUNGEN; i++) {
      let r = await abrufen(url, "HEAD");
      // Viele Server beantworten HEAD falsch → mit GET nachprüfen
      if (r.status === 405 || r.status === 403 || r.status === 404 || r.status >= 500) {
        r = await abrufen(url, "GET");
        await r.body?.cancel();
      }
      const loc = r.headers.get("location");
      if (r.status >= 300 && r.status < 400 && loc) {
        const naechste = new URL(loc, url).toString();
        // reine Schreibweise (http→https, Schrägstrich am Ende) nicht als Weiterleitung werten
        const norm = (u: string) => u.replace(/^http:/, "https:").replace(/\/$/, "");
        if (norm(naechste) !== norm(url)) weitergeleitet = true;
        url = naechste;
        continue;
      }
      const ms = Date.now() - t0;
      if (r.status >= 200 && r.status < 300)
        return { url: start, art: weitergeleitet ? "weiterleitung" : "ok", status: r.status, ziel: weitergeleitet ? url : null, fehler: null, ms };
      return { url: start, art: "fehler", status: r.status, ziel: weitergeleitet ? url : null, fehler: `HTTP ${r.status}`, ms };
    }
    return { url: start, art: "fehler", status: null, ziel: url, fehler: "zu viele Weiterleitungen", ms: Date.now() - t0 };
  } catch (e) {
    const err = e as Error & { cause?: { code?: string } };
    const grund = err.name === "AbortError" ? "Zeitüberschreitung" : err.cause?.code ?? err.message;
    return { url: start, art: "nicht_erreichbar", status: null, ziel: null, fehler: grund, ms: Date.now() - t0 };
  }
}

async function parallel<T, R>(liste: T[], n: number, fn: (x: T) => Promise<R>) {
  const out: R[] = new Array(liste.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < liste.length) {
      const k = i++;
      out[k] = await fn(liste[k]);
      process.stdout.write(".");
    }
  }));
  process.stdout.write("\n");
  return out;
}

const urls = [...new Set(daten.flatMap((e) => [...e.quellen.map((q) => q.url), ...(e.kontakt_url ? [e.kontakt_url] : [])]))];
console.log(`Prüfe ${urls.length} URLs aus ${daten.length} Einträgen …`);
const ergebnisse = await parallel(urls, PARALLEL, pruefe);
const nachUrl = new Map(ergebnisse.map((r) => [r.url, r]));

const heute = new Date();
const tageSeit = (d: string) => Math.floor((heute.getTime() - new Date(d).getTime()) / 86_400_000);
const kaputt = (r?: Ergebnis) => !r || r.art === "fehler" || r.art === "nicht_erreichbar";

const proEintrag = daten.map((e) => {
  const quellen = e.quellen.map((q) => ({ ...q, ergebnis: nachUrl.get(q.url)! }));
  const kontakt = e.kontakt_url ? nachUrl.get(e.kontakt_url)! : null;
  const auffaellig: string[] = [];
  if (quellen.every((q) => kaputt(q.ergebnis))) auffaellig.push("alle Quellen nicht erreichbar");
  else if (quellen.some((q) => kaputt(q.ergebnis))) auffaellig.push("einzelne Quellen nicht erreichbar");
  if (kontakt && kaputt(kontakt)) auffaellig.push("Kontakt-Link kaputt");
  if (quellen.some((q) => q.ergebnis.art === "weiterleitung") || kontakt?.art === "weiterleitung") auffaellig.push("Weiterleitung, Link ggf. aktualisieren");
  if (tageSeit(e.geprueft_am) > PRUEFDATUM_WARNUNG_TAGE) auffaellig.push(`Prüfdatum ${e.geprueft_am} älter als ${PRUEFDATUM_WARNUNG_TAGE} Tage`);
  if (e.status === "aktiv_offiziell" && quellen.filter((q) => q.typ === "offiziell").every((q) => kaputt(q.ergebnis)))
    auffaellig.push("„aktiv_offiziell“, aber offizielle Quelle tot → Status prüfen");
  return { slug: e.slug, name: `${e.kirche}, ${e.ort}`, status: e.status, quellen, kontakt, auffaellig };
});

const zaehl = (a: Ergebnis["art"]) => ergebnisse.filter((r) => r.art === a).length;
const datum = heute.toISOString().slice(0, 10);
const zeile = (r: Ergebnis) =>
  r.art === "ok" ? `✓ ${r.status}` : r.art === "weiterleitung" ? `↪ ${r.status} → ${r.ziel}` : `✗ ${r.fehler}${r.ziel ? ` (nach Weiterleitung auf ${r.ziel})` : ""}`;

let md = `# Link-Bericht vom ${datum}\n\n`;
md += `${urls.length} URLs geprüft: **${zaehl("ok")} ok**, ${zaehl("weiterleitung")} Weiterleitungen, ${zaehl("fehler")} Fehler, ${zaehl("nicht_erreichbar")} nicht erreichbar.\n\n`;
md += `Hinweis: Manche Seiten (v. a. Zeitungen) sperren automatische Abrufe (403). Dann im Browser gegenprüfen.\n\n`;
const auff = proEintrag.filter((e) => e.auffaellig.length);
md += `## Auffällige Einträge (${auff.length})\n\n`;
for (const e of auff) {
  md += `### ${e.name} · \`${e.slug}\` · ${e.status}\n`;
  for (const a of e.auffaellig) md += `- **${a}**\n`;
  for (const q of e.quellen) md += `- Quelle (${q.typ}): ${q.url}\n  ${zeile(q.ergebnis)}\n`;
  if (e.kontakt) md += `- Kontakt: ${e.kontakt.url}\n  ${zeile(e.kontakt)}\n`;
  md += "\n";
}
md += `## Alle URLs\n\n| Ergebnis | URL |\n|---|---|\n`;
for (const r of [...ergebnisse].sort((a, b) => a.art.localeCompare(b.art))) md += `| ${zeile(r).replace(/\|/g, "\\|")} | ${r.url} |\n`;

mkdirSync(new URL("docs/", root), { recursive: true });
writeFileSync(new URL("docs/link-bericht.md", root), md);
writeFileSync(new URL("docs/link-bericht.json", root), JSON.stringify({ datum, ergebnisse, eintraege: proEintrag.map(({ slug, auffaellig }) => ({ slug, auffaellig })) }, null, 2));

console.log(`✓ ${zaehl("ok")} ok · ↪ ${zaehl("weiterleitung")} Weiterleitungen · ✗ ${zaehl("fehler")} Fehler · ✗ ${zaehl("nicht_erreichbar")} nicht erreichbar`);
console.log(`${auff.length} auffällige Einträge → docs/link-bericht.md`);
