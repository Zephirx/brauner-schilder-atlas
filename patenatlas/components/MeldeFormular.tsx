"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";

/** Kein Backend: Das Formular baut eine E-Mail zusammen und öffnet das Mailprogramm. */
export function MeldeFormular() {
  const [text, setText] = useState<string | null>(null);

  function absenden(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const w = (k: string) => String(f.get(k) ?? "").trim();
    const art = w("art");
    const zeilen = [
      `Art der Meldung: ${art}`,
      `Kirche: ${w("kirche")}`,
      `Ort / PLZ: ${w("ort")}`,
      `Land: ${w("land")}`,
      `Link zur Quelle: ${w("quelle")}`,
      `Preise / Preisstufen: ${w("preise") || "–"}`,
      `Läuft die Aktion noch?: ${w("laufend") || "–"}`,
      "",
      "Weitere Hinweise:",
      w("hinweise") || "–",
      "",
      `Ich schreibe als: ${w("rolle") || "–"}`,
    ];
    const body = zeilen.join("\n");
    const betreff = `${art}: ${w("kirche")}, ${w("ort")}`;
    if (SITE.email) {
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(betreff)}&body=${encodeURIComponent(body)}`;
    }
    setText(`Betreff: ${betreff}\n\n${body}`);
  }

  const feld = "mt-1.5 h-11 w-full rounded border border-linie bg-white/70 px-3 text-[15px] outline-none focus:border-wald";
  const label = "kicker block";

  return (
    <form onSubmit={absenden} className="space-y-6">
      <fieldset>
        <legend className={label}>Was möchten Sie melden?</legend>
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
          {["Neue Patenschaft", "Korrektur zu einem Eintrag", "Aktion ist beendet"].map((a, i) => (
            <label key={a} className="flex items-center gap-2"><input type="radio" name="art" value={a} defaultChecked={i === 0} className="accent-[#173c35]" /> {a}</label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block"><span className={label}>Kirche *</span><input name="kirche" required className={feld} placeholder="z. B. St. Martin" /></label>
        <label className="block"><span className={label}>Ort / PLZ *</span><input name="ort" required className={feld} placeholder="z. B. 12345 Musterstadt" /></label>
        <label className="block"><span className={label}>Land</span>
          <select name="land" className={feld} defaultValue="Deutschland"><option>Deutschland</option><option>Österreich</option><option>Schweiz</option></select>
        </label>
        <label className="block"><span className={label}>Link zur Quelle *</span><input name="quelle" type="url" required className={feld} placeholder="https://…" /></label>
        <label className="block"><span className={label}>Preise, falls bekannt</span><input name="preise" className={feld} placeholder="z. B. 25–500 €" /></label>
        <label className="block"><span className={label}>Läuft die Aktion noch?</span>
          <select name="laufend" className={feld} defaultValue=""><option value="">weiß nicht</option><option>ja</option><option>nein</option></select>
        </label>
        <label className="block sm:col-span-2"><span className={label}>Weitere Hinweise</span>
          <textarea name="hinweise" rows={4} className={`${feld} h-auto py-2`} placeholder="Urkunde? Spendenbescheinigung? Namensnennung? Ansprechpartner der Gemeinde?" />
        </label>
        <label className="block sm:col-span-2"><span className={label}>Ich schreibe als</span>
          <select name="rolle" className={feld} defaultValue=""><option value="">bitte wählen</option><option>Vertreter/in der Gemeinde oder des Fördervereins</option><option>Privatperson</option></select>
        </label>
      </div>
      <p className="text-sm text-anthrazit-2">Bitte keine Bankdaten schicken – wir verlinken ohnehin nur auf die offizielle Seite.</p>
      <button type="submit" className="rounded bg-wald px-7 py-3.5 font-semibold text-creme transition hover:bg-wald-2">
        {SITE.email ? "E-Mail vorbereiten" : "Text erzeugen"}
      </button>
      {text && (
        <div role="status" className="rounded border border-messing/60 bg-creme-2 p-4 text-sm">
          {SITE.email
            ? <p>Ihr Mailprogramm sollte sich geöffnet haben. Falls nicht, kopieren Sie diesen Text an <a className="text-wald underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>:</p>
            : <p><strong>Hinweis für den Betreiber:</strong> Es ist noch keine Kontaktadresse hinterlegt (<code>NEXT_PUBLIC_KONTAKT_EMAIL</code>). So sähe die Meldung aus:</p>}
          <pre className="mt-2 whitespace-pre-wrap rounded bg-white/70 p-3 text-xs">{text}</pre>
        </div>
      )}
    </form>
  );
}
