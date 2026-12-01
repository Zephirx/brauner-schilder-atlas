"use client";

import dynamic from "next/dynamic";

/** Leaflet nur im Browser laden – hält das initiale JS klein */
const KarteLazy = dynamic(() => import("./Karte"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[60vh] min-h-[360px] items-center justify-center rounded-lg border border-stone-200 bg-stone-100 text-sm text-stone-500">
      Karte wird geladen …
    </div>
  ),
});

export default KarteLazy;
