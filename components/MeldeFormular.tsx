"use client";

import Link from "next/link";
import { useState } from "react";

const MAX_MB = 8;
const TYPEN = ["image/jpeg", "image/png", "image/webp", "image/heic"];

type Status =
  | { art: "idle" }
  | { art: "sendet" }
  | { art: "ok" }
  | { art: "demo"; vorschau: string }
  | { art: "fehler"; text: string };

export function MeldeFormular({ endpoint, bundeslaender }: { endpoint: string; bundeslaender: readonly string[] }) {
  const [status, setStatus] = useState<Status>({ art: "idle" });
  const [fotoInfo, setFotoInfo] = useState<string>("");

  function pruefeFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.setCustomValidity("");
    setFotoInfo("");
    if (!f) return;
    if (!TYPEN.includes(f.type)) e.target.setCustomValidity("Bitte JPG, PNG, WebP oder HEIC hochladen.");
    else if (f.size > MAX_MB * 1024 * 1024) e.target.setCustomValidity(`Maximal ${MAX_MB} MB.`);
    else setFotoInfo(`${f.name} · ${(f.size / 1024 / 1024).toFixed(1)} MB`);
    e.target.reportValidity();
  }

  async function absenden(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (fd.get("website")) return; // Honeypot: Bots füllen dieses Feld aus

    if (!endpoint) {
      const obj: Record<string, unknown> = {};
      fd.forEach((v, k) => { if (k !== "website") obj[k] = v instanceof File ? (v.name || null) : v; });
      setStatus({ art: "demo", vorschau: JSON.stringify(obj, null, 2) });
      return;
    }

    setStatus({ art: "sendet" });
    try {
      const res = await fetch(endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.reset();
      setFotoInfo("");
      setStatus({ art: "ok" });
    } catch (err) {
      setStatus({ art: "fehler", text: err instanceof Error ? err.message : "Unbekannter Fehler" });
    }
  }

  const feld = "mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-base focus:border-braun-500 focus:outline-none focus:ring-2 focus:ring-braun-200";
  const label = "block text-sm font-medium text-stone-800";

  if (status.art === "ok") {
    return (
      <div role="status" className="rounded-lg border border-green-300 bg-green-50 p-4 text-green-900">
        <p className="font-semibold">Danke für deine Meldung!</p>
        <p className="mt-1 text-sm">Wir prüfen die Angaben und das Foto, bevor der Eintrag veröffentlicht wird.</p>
        <button type="button" onClick={() => setStatus({ art: "idle" })} className="mt-3 text-sm underline">Weiteres Schild melden</button>
      </div>
    );
  }

  return (
    <form onSubmit={absenden} encType="multipart/form-data" className="space-y-5">
      <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900">
        <strong>Sicherheit zuerst:</strong> Fotografiere niemals während der Fahrt. Nur Beifahrer:innen – oder
        Fotos vom Parkplatz bzw. von abseits der Fahrbahn.
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="autobahn" className={label}>Autobahn *</label>
          <input id="autobahn" name="autobahn" required pattern="^[Aa] ?\d{1,3}$" placeholder="z. B. A7" className={feld} inputMode="text" />
        </div>
        <div>
          <label htmlFor="richtung" className={label}>Fahrtrichtung *</label>
          <input id="richtung" name="richtung" required placeholder="z. B. Richtung Hamburg" className={feld} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="abschnitt" className={label}>Abschnitt / Nähe welcher Anschlussstelle?</label>
          <input id="abschnitt" name="abschnitt" placeholder="z. B. zwischen AS … und AS …, km …" className={feld} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="schildText" className={label}>Text auf dem Schild *</label>
          <input id="schildText" name="schildText" required maxLength={200} className={feld} />
        </div>
        <div>
          <label htmlFor="ort" className={label}>Ort der Sehenswürdigkeit</label>
          <input id="ort" name="ort" className={feld} />
        </div>
        <div>
          <label htmlFor="bundesland" className={label}>Bundesland *</label>
          <select id="bundesland" name="bundesland" required className={feld} defaultValue="">
            <option value="" disabled>Bitte wählen</option>
            {bundeslaender.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="hinweise" className={label}>Hinweise (optional)</label>
          <textarea id="hinweise" name="hinweise" rows={3} maxLength={2000} className={feld}
            placeholder="Was erwartet Besucher? Lohnt sich der Abstecher?" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="foto" className={label}>Foto des Schilds (optional, max. {MAX_MB} MB)</label>
          <input id="foto" name="foto" type="file" accept="image/jpeg,image/png,image/webp,image/heic" onChange={pruefeFoto}
            className="mt-1 block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-braun-100 file:px-3 file:py-2 file:font-medium file:text-braun-800" />
          {fotoInfo && <p className="mt-1 text-xs text-stone-500">{fotoInfo}</p>}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="email" className={label}>E-Mail für Rückfragen (optional)</label>
          <input id="email" name="email" type="email" autoComplete="email" className={feld} />
        </div>
      </div>

      {/* Honeypot – für Menschen unsichtbar */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <fieldset className="space-y-3 text-sm">
        <label className="flex gap-2">
          <input type="checkbox" name="fotoRechte" value="ja" className="mt-1" />
          <span>Falls ich ein Foto hochlade: Ich habe es selbst aufgenommen und räume dem {`Brauner-Schilder-Atlas`} ein
            einfaches, unbefristetes Nutzungsrecht zur Veröffentlichung ein. Auf dem Foto sind keine Personen oder Kennzeichen erkennbar.</span>
        </label>
        <label className="flex gap-2">
          <input type="checkbox" name="datenschutz" value="ja" required className="mt-1" />
          <span>Ich habe die <Link href="/datenschutz/">Datenschutzerklärung</Link> gelesen und bin mit der Verarbeitung meiner Angaben einverstanden. *</span>
        </label>
      </fieldset>

      <button type="submit" disabled={status.art === "sendet"}
        className="w-full rounded-lg bg-braun-600 px-5 py-3 font-semibold text-white hover:bg-braun-700 disabled:opacity-60 sm:w-auto">
        {status.art === "sendet" ? "Wird gesendet …" : "Schild melden"}
      </button>

      {status.art === "fehler" && (
        <p role="alert" className="text-sm text-red-700">Senden fehlgeschlagen ({status.text}). Bitte später erneut versuchen.</p>
      )}
      {status.art === "demo" && (
        <div role="status" className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <p><strong>Demo-Modus:</strong> Es ist noch kein Formular-Endpunkt konfiguriert (<code>NEXT_PUBLIC_FORM_ENDPOINT</code>).
            Es wurde nichts gesendet. Diese Daten wären übermittelt worden:</p>
          <pre className="mt-2 overflow-x-auto rounded bg-white p-2 text-xs">{status.vorschau}</pre>
        </div>
      )}
      <p className="text-xs text-stone-500">* Pflichtfeld</p>
    </form>
  );
}
