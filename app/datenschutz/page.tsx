import type { Metadata } from "next";

export const metadata: Metadata = { title: "Datenschutz", robots: { index: false }, alternates: { canonical: "/datenschutz/" } };

export default function Datenschutz() {
  return (
    <div className="max-w-2xl space-y-3">
      <h1 className="text-2xl font-bold text-braun-800">Datenschutzerklärung</h1>
      <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm">
        Platzhalter – vor dem Livegang durch eine vollständige Datenschutzerklärung ersetzen. Zu berücksichtigen u. a.:
        Hosting (Vercel), Kartenkacheln von OpenStreetMap (IP-Übertragung an tile.openstreetmap.org),
        Formular-Dienst für „Schild melden“ inkl. Foto-Upload, später Werbung/Affiliate-Links und Cookie-Einwilligung.
      </p>
    </div>
  );
}
