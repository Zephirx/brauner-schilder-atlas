import type { Metadata } from "next";

export const metadata: Metadata = { title: "Impressum", robots: { index: false }, alternates: { canonical: "/impressum/" } };

export default function Impressum() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-32 sm:px-6">
      <h1 className="display text-6xl">Impressum</h1>
      <p className="mt-8 rounded-2xl border border-dashed border-gold/60 p-4 text-sm text-fg-2">
        Platzhalter – vor dem Livegang mit den Pflichtangaben nach § 5 DDG (Name, ladungsfähige Anschrift, E-Mail) und ggf. § 18 Abs. 2 MStV ergänzen.
      </p>
      <div className="mt-8 space-y-1 text-fg-2"><p>[Name]</p><p>[Straße Nr.]</p><p>[PLZ Ort]</p><p>E-Mail: [adresse]</p></div>
      <h2 className="serif mt-12 text-2xl font-semibold">Hinweis</h2>
      <p className="mt-3 text-fg-2">Der Brauner-Schilder-Atlas ist ein privates, unabhängiges Projekt und <strong>keine amtliche Quelle</strong>. Er steht in keiner Verbindung zur Autobahn GmbH des Bundes oder zu Straßenverkehrsbehörden. Alle Angaben ohne Gewähr.</p>
    </div>
  );
}
