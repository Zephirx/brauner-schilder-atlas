/**
 * Platzhalter für Werbeflächen. Später z. B. AdSense einsetzen – dann Consent-Banner (TTDSG/DSGVO)
 * und Datenschutzerklärung anpassen. Feste Mindesthöhe verhindert Layout-Sprünge (CLS).
 */
export function AdSlot({ id, format = "banner", className = "" }: { id: string; format?: "banner" | "rechteck"; className?: string }) {
  return (
    <aside aria-label="Anzeige (Platzhalter)" data-ad-slot={id}
      className={`flex items-center justify-center rounded-2xl border border-dashed border-line text-[10px] font-semibold uppercase tracking-[0.2em] text-fg-3 ${format === "banner" ? "min-h-[96px]" : "min-h-[250px]"} ${className}`}>
      Anzeige · Platzhalter
    </aside>
  );
}

/**
 * Affiliate-Box „Übernachten in der Nähe“ – Platzhalter.
 * Echte Partnerlinks mit rel="sponsored" kennzeichnen.
 */
export function UebernachtenBox({ ort, lat, lng }: { ort: string; lat: number; lng: number }) {
  const eintraege = ["Hotel", "Pension", "Ferienwohnung"];
  return (
    <aside aria-labelledby="ueb-titel" data-lat={lat} data-lng={lng} className="rounded-2xl border border-line p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="ueb-titel" className="serif text-lg font-semibold">Übernachten in der Nähe</h2>
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-fg-3">Anzeige</span>
      </div>
      <p className="mt-1 text-sm text-fg-2">rund um {ort}</p>
      <ul className="mt-4 space-y-2">
        {eintraege.map((e) => (
          <li key={e} className="flex items-center justify-between gap-3 rounded-xl bg-bg-2 px-3 py-2.5 text-sm">
            <span><span className="font-medium">{e}</span> <span className="text-fg-3">· Partner-Platzhalter</span></span>
            <span aria-disabled className="rounded-full border border-line px-3 py-1 text-xs text-fg-3">bald</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11px] leading-relaxed text-fg-3">Hier erscheinen später Partnerangebote. Bei Buchung über Partnerlinks erhalten wir ggf. eine Provision.</p>
    </aside>
  );
}
