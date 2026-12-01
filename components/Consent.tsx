"use client";

import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import { useEffect, useState, useSyncExternalStore } from "react";
import { SITE } from "@/lib/site";

/**
 * Minimales, eigenes Einwilligungsmanagement (TDDDG/DSGVO):
 * – Banner erscheint nur, wenn überhaupt einwilligungspflichtige Dienste konfiguriert sind (AdSense).
 * – Ohne Zustimmung wird nichts von Google geladen.
 * – Entscheidung wird lokal gespeichert und kann über „Cookie-Einstellungen“ geändert werden.
 */
const KEY = "bsa-consent";
type Wert = { werbung: boolean; datum: string } | null;

const lauscher = new Set<() => void>();
function lesen(): Wert {
  try { const v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch { return null; }
}
let cache: Wert | undefined;
function snapshot() { if (cache === undefined) cache = lesen(); return cache; }
export function setzeConsent(werbung: boolean) {
  cache = { werbung, datum: new Date().toISOString() };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch {}
  lauscher.forEach((l) => l());
}
export function oeffneEinstellungen() {
  cache = null;
  try { localStorage.removeItem(KEY); } catch {}
  lauscher.forEach((l) => l());
}
function abonnieren(l: () => void) { lauscher.add(l); return () => { lauscher.delete(l); }; }

/** undefined = Server/noch unbekannt, null = noch nicht entschieden */
export function useConsent(): Wert | undefined {
  return useSyncExternalStore(abonnieren, snapshot, () => undefined);
}

export const consentNoetig = () => Boolean(SITE.adsenseClient);

export function ConsentBanner() {
  const c = useConsent();
  const [bereit, setBereit] = useState(false);
  useEffect(() => { const t = setTimeout(() => setBereit(true), 600); return () => clearTimeout(t); }, []);
  const zeigen = bereit && consentNoetig() && c === null;
  return (
    <AnimatePresence>
      {zeigen && (
        <m.div role="dialog" aria-labelledby="consent-titel" aria-describedby="consent-text"
          initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-3xl border border-line bg-card p-5 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.45)] sm:bottom-5 sm:p-6">
          <p id="consent-titel" className="serif text-xl font-semibold">Kurz gefragt</p>
          <p id="consent-text" className="mt-2 text-sm leading-relaxed text-fg-2">
            Der Atlas ist kostenlos und finanziert sich über Werbung. Dürfen wir dafür Google AdSense laden? Dabei können Cookies gesetzt
            und Daten an Google übermittelt werden. Ohne Zustimmung siehst du neutrale Platzhalter – alles andere funktioniert genauso.{" "}
            <Link href="/datenschutz/#abschnitt-9" className="text-gold-fg underline">Details</Link>
          </p>
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setzeConsent(false)} className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-fg">Nur notwendige</button>
            <button type="button" onClick={() => setzeConsent(true)} className="rounded-full bg-fg px-5 py-2.5 text-sm font-semibold text-bg">Werbung erlauben</button>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function ConsentLink({ className = "" }: { className?: string }) {
  if (!consentNoetig()) return <span className={className}>derzeit ist keine Werbung aktiv</span>;
  return <button type="button" onClick={oeffneEinstellungen} className={className}>Cookie-Einstellungen öffnen</button>;
}
