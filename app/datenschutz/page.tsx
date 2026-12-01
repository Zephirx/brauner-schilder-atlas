import type { Metadata } from "next";

export const metadata: Metadata = { title: "Datenschutz", robots: { index: false }, alternates: { canonical: "/datenschutz/" } };

export default function Datenschutz() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-32 sm:px-6">
      <h1 className="display text-6xl">Datenschutz</h1>
      <p className="mt-8 rounded-2xl border border-dashed border-gold/60 p-4 text-sm text-fg-2">
        Platzhalter – vor dem Livegang durch eine vollständige Datenschutzerklärung ersetzen.
      </p>
      <h2 className="serif mt-10 text-2xl font-semibold">Zu berücksichtigen</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-fg-2">
        <li>Hosting (z. B. Vercel) und Server-Logfiles</li>
        <li>Kartenkacheln und Kartenstil von OpenFreeMap (tiles.openfreemap.org) – IP-Adresse wird beim Laden übertragen</li>
        <li>Roadtrip-Planer: Ortssuche über Photon (photon.komoot.io), Routenberechnung über den OSRM-Demo-Server (router.project-osrm.org)</li>
        <li>Formular „Schild melden“ inkl. Foto-Upload über den gewählten Formular-Dienst</li>
        <li>Lokaler Speicher (localStorage) nur für die Design-Einstellung hell/dunkel</li>
        <li>Später: Werbung, Affiliate-Links und ggf. Cookie-Einwilligung</li>
      </ul>
      <p className="mt-8 text-sm text-fg-3">Keine amtliche Quelle. Angaben ohne Gewähr.</p>
    </div>
  );
}
