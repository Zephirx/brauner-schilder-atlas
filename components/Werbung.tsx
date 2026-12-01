/**
 * Platzhalter für Werbeflächen. Später durch AdSense o. Ä. ersetzen –
 * dann Cookie-Consent (TTDSG/DSGVO) und Datenschutzerklärung anpassen!
 * Feste Mindesthöhe verhindert Layout-Verschiebungen (CLS).
 */
export function AdSlot({ id, format = "banner" }: { id: string; format?: "banner" | "rechteck" }) {
  const h = format === "banner" ? "min-h-[100px]" : "min-h-[250px]";
  return (
    <aside aria-label="Anzeige" data-ad-slot={id}
      className={`my-6 flex ${h} items-center justify-center rounded-md border border-dashed border-stone-300 bg-stone-100 text-xs uppercase tracking-wider text-stone-400`}>
      Anzeige · Platzhalter ({id})
    </aside>
  );
}

/**
 * Platzhalter für Affiliate-Box „Hotels in der Nähe".
 * Links später durch Partner-Links ersetzen und mit rel="sponsored" kennzeichnen.
 */
export function AffiliateBox({ ort, lat, lng }: { ort: string; lat: number; lng: number }) {
  const angebote = [
    { name: "Partner-Hotel A (Platzhalter)", info: "ca. x km entfernt · ab xx €" },
    { name: "Partner-Hotel B (Platzhalter)", info: "ca. x km entfernt · ab xx €" },
    { name: "Partner-Pension C (Platzhalter)", info: "ca. x km entfernt · ab xx €" },
  ];
  return (
    <aside aria-labelledby="affiliate-titel" data-lat={lat} data-lng={lng}
      className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="affiliate-titel" className="font-semibold">Hotels in der Nähe von {ort}</h2>
        <span className="text-[11px] uppercase tracking-wider text-stone-400">Werbung</span>
      </div>
      <ul className="mt-3 divide-y divide-stone-100">
        {angebote.map((a) => (
          <li key={a.name} className="flex items-center justify-between gap-3 py-2 text-sm">
            <div>
              <p className="font-medium">{a.name}</p>
              <p className="text-stone-500">{a.info}</p>
            </div>
            <a href="#" rel="sponsored nofollow" aria-disabled
              className="shrink-0 rounded bg-braun-600 px-3 py-1.5 text-xs font-semibold text-white no-underline hover:bg-braun-700">
              Ansehen
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-stone-400">*Affiliate-Links: Bei einer Buchung erhalten wir ggf. eine Provision.</p>
    </aside>
  );
}
