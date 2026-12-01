"use client";

import Link from "next/link";
import { useState } from "react";
import { BUNDESLAENDER } from "@/lib/schema";
import { SITE } from "@/lib/site";
import { IconKamera, IconHaken, IconInfo } from "./Icons";

const MAX_MB = 8;
const TYPEN = ["image/jpeg", "image/png", "image/webp", "image/heic"];
type Status = { art: "idle" } | { art: "sendet" } | { art: "ok"; ohneFoto?: boolean } | { art: "demo"; vorschau: string } | { art: "fehler"; text: string };

export function MeldeFormular({ endpoint }: { endpoint: string }) {
  const [status, setStatus] = useState<Status>({ art: "idle" });
  const [vorschau, setVorschau] = useState<string | null>(null);

  function foto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.setCustomValidity("");
    setVorschau(null);
    if (!f) return;
    if (!TYPEN.includes(f.type)) e.target.setCustomValidity("Bitte JPG, PNG, WebP oder HEIC.");
    else if (f.size > MAX_MB * 1024 * 1024) e.target.setCustomValidity(`Maximal ${MAX_MB} MB.`);
    else setVorschau(URL.createObjectURL(f));
    e.target.reportValidity();
  }

  async function senden(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("website")) return; // Honeypot
    if (!endpoint) {
      const o: Record<string, unknown> = {};
      fd.forEach((v, k) => { if (k !== "website") o[k] = v instanceof File ? v.name || null : v; });
      setStatus({ art: "demo", vorschau: JSON.stringify(o, null, 2) });
      return;
    }
    setStatus({ art: "sendet" });
    const senden = (daten: FormData) => fetch(endpoint, { method: "POST", body: daten, headers: { Accept: "application/json" } });
    try {
      const datei = fd.get("foto");
      const hatFoto = datei instanceof File && datei.size > 0;
      if (!hatFoto) fd.delete("foto");
      let r = await senden(fd);
      // Manche Formular-Tarife nehmen keine Dateien an → ohne Foto erneut senden
      if (!r.ok && hatFoto) {
        fd.delete("foto");
        fd.set("foto_hinweis", "Foto konnte nicht übertragen werden – Absender wurde gebeten, es per E-Mail zu schicken.");
        r = await senden(fd);
        if (r.ok) { setStatus({ art: "ok", ohneFoto: true }); return; }
      }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      setStatus({ art: "ok" });
    } catch (err) {
      setStatus({ art: "fehler", text: err instanceof Error ? err.message : "Fehler" });
    }
  }

  const feld = "mt-2 h-13 w-full rounded-2xl border border-line bg-card px-4 py-3 text-base text-fg outline-none transition placeholder:text-fg-3 focus:border-gold";
  const label = "text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-3";

  if (status.art === "ok") return (
    <div role="status" className="karte p-10 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold/20 text-gold-fg"><IconHaken size={30} strich={2} /></span>
      <p className="display mt-6 text-5xl">Danke!</p>
      <p className="mt-3 text-fg-2">Wir prüfen die Angaben, bevor der Eintrag erscheint.</p>
      {status.ohneFoto && SITE.betreiber.email && (
        <p className="mx-auto mt-4 max-w-md rounded-2xl bg-bg-2 p-4 text-sm text-fg-2">
          Dein Foto konnte leider nicht mitgeschickt werden. Magst du es per E-Mail an{" "}
          <a href={`mailto:${SITE.betreiber.email}?subject=${encodeURIComponent("Foto für den Schilder-Atlas")}`} className="text-gold-fg underline">{SITE.betreiber.email}</a> senden?
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={senden} className="space-y-8">
      <p className="flex gap-3 rounded-2xl bg-bg-2 p-4 text-sm leading-relaxed text-fg-2">
        <IconInfo size={18} className="mt-0.5 shrink-0 text-gold-fg" />
        <span><strong className="text-fg">Sicherheit zuerst:</strong> Fotografiere nie während der Fahrt – nur vom Beifahrersitz oder abseits der Fahrbahn.</span>
      </p>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block"><span className={label}>Autobahn *</span><input name="autobahn" required pattern="^[Aa] ?\d{1,3}$" placeholder="A7" className={feld} /></label>
        <label className="block"><span className={label}>Fahrtrichtung *</span><input name="richtung" required placeholder="Richtung Kassel" className={feld} /></label>
        <label className="block sm:col-span-2"><span className={label}>Text auf dem Schild *</span><input name="schildtext" required maxLength={200} placeholder="z. B. Weltkulturerbe Wartburg" className={feld} /></label>
        <label className="block"><span className={label}>Kilometer / Anschlussstellen</span><input name="lage" placeholder="km 281 oder zwischen AS … und AS …" className={feld} /></label>
        <label className="block"><span className={label}>Bundesland *</span>
          <select name="bundesland" required defaultValue="" className={feld}><option value="" disabled>Bitte wählen</option>{BUNDESLAENDER.map((b) => <option key={b}>{b}</option>)}</select>
        </label>
        <label className="block sm:col-span-2"><span className={label}>Was erwartet Besucher?</span><textarea name="hinweise" rows={4} maxLength={2000} className={feld} placeholder="Deine Tipps in eigenen Worten" /></label>
      </div>

      <label className="group flex cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-3xl border-2 border-dashed border-line bg-bg-2/50 p-8 text-center transition hover:border-gold/60">
        {vorschau
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={vorschau} alt="Vorschau deines Fotos" className="max-h-64 rounded-2xl object-contain" />
          : <span className="grid h-16 w-16 place-items-center rounded-full bg-card text-fg-2 ring-1 ring-line transition group-hover:scale-105"><IconKamera size={28} /></span>}
        <span className="font-semibold text-fg">{vorschau ? "Anderes Foto wählen" : "Foto hinzufügen"}</span>
        <span className="text-sm text-fg-3">JPG, PNG, WebP oder HEIC · max. {MAX_MB} MB · nur eigene Fotos</span>
        <input name="foto" type="file" accept="image/jpeg,image/png,image/webp,image/heic" onChange={foto} className="sr-only" />
      </label>

      <label className="block"><span className={label}>E-Mail für Rückfragen (optional)</span><input name="email" type="email" autoComplete="email" className={feld} /></label>
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden"><input name="website" tabIndex={-1} autoComplete="off" /></div>

      <fieldset className="space-y-3 text-sm text-fg-2">
        <label className="flex gap-3"><input type="checkbox" name="fotoRechte" value="ja" className="mt-1 h-4 w-4 accent-[var(--gold)]" />
          <span>Das Foto habe ich selbst aufgenommen. Ich räume dem Brauner-Schilder-Atlas ein einfaches, unbefristetes Nutzungsrecht ein (Veröffentlichung mit Namensnennung oder unter CC BY-SA 4.0). Keine Personen oder Kennzeichen erkennbar.</span></label>
        <label className="flex gap-3"><input type="checkbox" name="datenschutz" value="ja" required className="mt-1 h-4 w-4 accent-[var(--gold)]" />
          <span>Ich habe die <Link href="/datenschutz/" className="text-gold-fg">Datenschutzerklärung</Link> gelesen. *</span></label>
      </fieldset>

      <button type="submit" disabled={status.art === "sendet"} className="h-14 w-full rounded-full bg-fg px-8 text-lg font-semibold text-bg transition hover:opacity-90 disabled:opacity-50 sm:w-auto">
        {status.art === "sendet" ? "Wird gesendet …" : "Schild melden"}
      </button>
      {status.art === "fehler" && <p role="alert" className="text-sm text-red-600">Senden fehlgeschlagen ({status.text}).</p>}
      {status.art === "demo" && (
        <div role="status" className="rounded-2xl border border-dashed border-gold/60 p-4 text-sm">
          <p><strong>Demo-Modus:</strong> Es ist noch kein Formular-Dienst eingerichtet (<code>NEXT_PUBLIC_FORM_ENDPOINT</code>). Nichts wurde gesendet. Übermittelt worden wäre:</p>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-bg-2 p-3 text-xs">{status.vorschau}</pre>
        </div>
      )}
    </form>
  );
}
