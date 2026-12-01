import type { Metadata } from "next";

export const metadata: Metadata = { title: "Impressum", robots: { index: false }, alternates: { canonical: "/impressum/" } };

export default function Impressum() {
  return (
    <div className="max-w-2xl space-y-3">
      <h1 className="text-2xl font-bold text-braun-800">Impressum</h1>
      <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm">
        Platzhalter – vor dem Livegang mit den Pflichtangaben nach § 5 DDG (Name, ladungsfähige Anschrift, Kontakt)
        und ggf. § 18 Abs. 2 MStV ergänzen.
      </p>
      <p>[Name]<br />[Straße Nr.]<br />[PLZ Ort]<br />E-Mail: [adresse]</p>
    </div>
  );
}
