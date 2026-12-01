import type { Metadata } from "next";
import { Suspense } from "react";
import { getKurzListe } from "@/lib/schilder";
import { KarteMitFokus } from "./KarteMitFokus";

export const metadata: Metadata = {
  title: "Karte aller braunen Schilder",
  description: "Interaktive Karte (OpenStreetMap) mit allen touristischen Unterrichtungstafeln an deutschen Autobahnen.",
  alternates: { canonical: "/karte/" },
};

export default function KartePage() {
  const items = getKurzListe();
  return (
    <>
      <h1 className="text-2xl font-bold text-braun-800">Karte</h1>
      <p className="mb-4 mt-1 text-sm text-stone-600">
        {items.length} Schilder. Tippe auf einen Marker für Details. Positionen von Platzhalter-Einträgen sind nur grob.
      </p>
      <Suspense fallback={<div className="h-[70vh] rounded-lg bg-stone-100" />}>
        <KarteMitFokus items={items} />
      </Suspense>
    </>
  );
}
