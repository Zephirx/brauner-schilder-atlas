import type { Metadata } from "next";
import { KartenApp } from "@/components/KartenApp";
import { autobahnen, kurzListe } from "@/lib/data";

export const metadata: Metadata = {
  title: "Karte aller braunen Schilder",
  description: "Interaktive Vollbildkarte aller erfassten touristischen Unterrichtungstafeln – filterbar nach Autobahn und Kategorie.",
  alternates: { canonical: "/karte/" },
};

export default function KartenSeite() {
  return <KartenApp items={kurzListe()} autobahnen={autobahnen().map((a) => a.name)} />;
}
