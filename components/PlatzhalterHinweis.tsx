export function PlatzhalterBadge() {
  return (
    <span className="inline-flex items-center rounded border border-amber-400 bg-amber-100 px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-amber-900">
      Platzhalter
    </span>
  );
}

export function PlatzhalterBanner() {
  return (
    <div role="note" className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
      <strong>Demo-Eintrag:</strong> Alle Angaben auf dieser Seite sind Platzhalter und beschreiben keinen realen Ort.
      Koordinaten sind nur grob gesetzt. Bitte nicht für die Reiseplanung verwenden.
    </div>
  );
}
