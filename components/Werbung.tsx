"use client";

import { useEffect, useRef } from "react";
import { SITE, awinLink } from "@/lib/site";
import { useConsent } from "./Consent";

declare global { interface Window { adsbygoogle?: unknown[] } }

let adsenseGeladen = false;
function ladeAdsense() {
  if (adsenseGeladen || !SITE.adsenseClient) return;
  adsenseGeladen = true;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseClient}`;
  s.crossOrigin = "anonymous";
  document.head.appendChild(s);
}

/**
 * Werbefläche. Lädt AdSense nur, wenn eine Publisher-ID gesetzt ist UND eingewilligt wurde.
 * `slot` = AdSense-Anzeigenblock-ID (data-ad-slot). Feste Mindesthöhe verhindert Layout-Sprünge (CLS).
 */
export function AdSlot({ id, slot, format = "banner", className = "" }: { id: string; slot?: string; format?: "banner" | "rechteck"; className?: string }) {
  const consent = useConsent();
  const ref = useRef<HTMLModElement>(null);
  const adSlot = slot ?? SITE.adsenseSlot;
  const aktiv = Boolean(SITE.adsenseClient && adSlot && consent?.werbung);
  const hoehe = format === "banner" ? "min-h-[96px]" : "min-h-[250px]";

  useEffect(() => {
    if (!aktiv || !ref.current || ref.current.dataset.geladen) return;
    ladeAdsense();
    ref.current.dataset.geladen = "1";
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
  }, [aktiv]);

  if (aktiv) {
    return (
      <aside aria-label="Anzeige" className={`${hoehe} ${className}`}>
        <p className="mb-1 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-fg-3">Anzeige</p>
        <ins ref={ref} className="adsbygoogle block" style={{ display: "block" }} data-ad-client={SITE.adsenseClient} data-ad-slot={adSlot}
          data-ad-format={format === "banner" ? "horizontal" : "rectangle"} data-full-width-responsive="true" />
      </aside>
    );
  }
  return (
    <aside aria-label="Anzeige (Platzhalter)" data-ad-slot={id}
      className={`flex items-center justify-center rounded-2xl border border-dashed border-line text-[10px] font-semibold uppercase tracking-[0.2em] text-fg-3 ${hoehe} ${className}`}>
      Anzeige · Platzhalter
    </aside>
  );
}

/**
 * „Übernachten in der Nähe“. Mit gesetzter Booking.com-Partner-ID (aid) entstehen echte, als Anzeige
 * gekennzeichnete Suchlinks rund um den Ort; ohne ID bleibt es ein Platzhalter. Es wird nichts nachgeladen.
 */
export function UebernachtenBox({ ort, lat, lng }: { ort: string; lat: number; lng: number }) {
  void lat; void lng; // für spätere Umkreissuche reserviert
  const aid = SITE.bookingAid;
  const basis = (typ?: string) => {
    const p = new URLSearchParams({ ss: ort, lang: "de", ...(aid ? { aid } : {}) });
    if (typ) p.set("nflt", typ);
    return `https://www.booking.com/searchresults.html?${p.toString()}`;
  };
  const eintraege: [string, string, string | undefined][] = [
    ["Hotels", "in und um " + ort, "ht_id=204"],
    ["Pensionen & Gasthöfe", "regional übernachten", "ht_id=216"],
    ["Ferienwohnungen", "für längere Aufenthalte", "ht_id=201"],
  ];
  return (
    <aside aria-labelledby="ueb-titel" className="rounded-2xl border border-line p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="ueb-titel" className="serif text-lg font-semibold">Übernachten in der Nähe</h2>
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-fg-3">Anzeige</span>
      </div>
      <p className="mt-1 text-sm text-fg-2">rund um {ort}</p>
      <ul className="mt-4 space-y-2">
        {eintraege.map(([titel, sub, filter]) => (
          <li key={titel}>
            {aid ? (
              <a href={basis(filter)} target="_blank" rel="sponsored noopener"
                className="flex items-center justify-between gap-3 rounded-xl bg-bg-2 px-3 py-2.5 text-sm no-underline transition hover:bg-line/60">
                <span><span className="font-medium text-fg">{titel}</span> <span className="text-fg-3">· {sub}</span></span>
                <span className="text-xs font-semibold text-gold-fg">Booking.com ↗</span>
              </a>
            ) : (
              <span className="flex items-center justify-between gap-3 rounded-xl bg-bg-2 px-3 py-2.5 text-sm">
                <span><span className="font-medium">{titel}</span> <span className="text-fg-3">· Partner-Platzhalter</span></span>
                <span className="rounded-full border border-line px-3 py-1 text-xs text-fg-3">bald</span>
              </span>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11px] leading-relaxed text-fg-3">Partnerlinks: Bei einer Buchung erhalten wir ggf. eine Provision. Für dich ändert sich der Preis nicht.</p>
    </aside>
  );
}

/**
 * „Mietwagen vergleichen“ – Partnerlink zu CHECK24 über Awin, als Anzeige gekennzeichnet.
 * Es wird nichts nachgeladen; erst beim Klick erkennt der Partner die Partnerkennung.
 */
export function MietwagenBox({ text = "Für den nächsten Roadtrip: Mietwagen-Angebote vieler Anbieter vergleichen.", className = "" }: { text?: string; className?: string }) {
  const href = awinLink("check24", "https://www.check24.de/mietwagen/");
  if (!href) return null;
  return (
    <aside aria-label="Anzeige: Mietwagen vergleichen" className={`rounded-2xl border border-line p-5 ${className}`}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="serif text-lg font-semibold">Mietwagen vergleichen</p>
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-fg-3">Anzeige</span>
      </div>
      <p className="mt-1 text-sm text-fg-2">{text}</p>
      <a href={href} target="_blank" rel="sponsored noopener"
        className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-bg-2 px-3 py-2.5 text-sm no-underline transition hover:bg-line/60">
        <span className="font-medium text-fg">Mietwagen-Vergleich</span>
        <span className="text-xs font-semibold text-gold-fg">CHECK24 ↗</span>
      </a>
      <p className="mt-3 text-[11px] leading-relaxed text-fg-3">Partnerlink: Bei einer Buchung erhalten wir ggf. eine Provision. Für dich ändert sich der Preis nicht.</p>
    </aside>
  );
}
