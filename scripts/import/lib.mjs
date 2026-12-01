// Gemeinsame Helfer für die Import-Skripte (Wikipedia, Wikidata, Commons, Overpass).
// Läuft mit Node ≥ 22; hinter einem HTTPS-Proxy mit NODE_USE_ENV_PROXY=1 starten.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";

export const UA = "BraunerSchilderAtlas/1.0 (https://github.com/zephirx/brauner-schilder-atlas; Datenimport)";
export const ROOT = new URL("../../", import.meta.url);
export const pfad = (p) => new URL(p, ROOT);

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** fetch mit User-Agent, Wiederholung bei 429/5xx/Netzfehlern und kleiner Pause zwischen Aufrufen */
let letzter = 0;
export async function holen(url, { method = "GET", body, headers = {}, pause = 1000, versuche = 8, json = true, timeoutMs = 120000 } = {}) {
  for (let i = 1; i <= versuche; i++) {
    const warten = letzter + pause - Date.now();
    if (warten > 0) await sleep(warten);
    letzter = Date.now();
    try {
      const res = await fetch(url, { method, body, signal: AbortSignal.timeout(timeoutMs), headers: { "User-Agent": UA, "Api-User-Agent": UA, ...headers } });
      if (res.status === 429 || res.status >= 500) {
        const ra = Number(res.headers.get("retry-after"));
        const e = new Error(`HTTP ${res.status}`); e.retryAfter = Number.isFinite(ra) && ra > 0 ? ra * 1000 : 0; throw e;
      }
      if (!res.ok) { const e = new Error(`HTTP ${res.status} für ${url}`); e.endgueltig = true; throw e; }
      return json ? await res.json() : await res.text();
    } catch (e) {
      if (i === versuche || e.endgueltig) throw e;
      const ms = Math.max(e.retryAfter ?? 0, Math.min(60000, 3000 * 2 ** (i - 1)));
      console.warn(`  ! ${e.message} – neuer Versuch in ${ms / 1000}s`);
      await sleep(ms);
    }
  }
}

export function lesen(p, fallback) {
  const u = pfad(p);
  return existsSync(u) ? JSON.parse(readFileSync(u, "utf8")) : fallback;
}
export function schreiben(p, daten) {
  const u = pfad(p);
  mkdirSync(dirname(u.pathname), { recursive: true });
  writeFileSync(u, JSON.stringify(daten, null, 2) + "\n");
}

/** "A 7", "A7", "BAB 7" → "A7" */
export const normAutobahn = (s) => {
  const m = String(s).match(/(\d{1,3})/);
  return m ? `A${Number(m[1])}` : null;
};

/** Vergleichsschlüssel für Namen: Kleinbuchstaben, Umlaute aufgelöst, nur a–z0–9 */
export const schluessel = (s) =>
  String(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

export const slugify = (s) => schluessel(s).replace(/ /g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "");

/** Großkreisentfernung in km */
export function distKm(a, b) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
