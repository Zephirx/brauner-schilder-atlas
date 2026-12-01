import type { Kategorie } from "./schema";

export const KATEGORIE_INFO: Record<Kategorie, { label: string; mehrzahl: string; verlauf: [string, string, string] }> = {
  burg: { label: "Burg & Schloss", mehrzahl: "Burgen & Schlösser", verlauf: ["#3B2414", "#7A4A23", "#C8962E"] },
  kirche: { label: "Kirche & Kloster", mehrzahl: "Dome, Kirchen & Klöster", verlauf: ["#2A1A2E", "#6B3A4A", "#D9A066"] },
  natur: { label: "Natur & Landschaft", mehrzahl: "Natur & Landschaft", verlauf: ["#1E2A1A", "#4F6B3A", "#C9B458"] },
  stadt: { label: "Stadt & Altstadt", mehrzahl: "Städte & Altstädte", verlauf: ["#3A1C12", "#A2512C", "#E8B66B"] },
  industrie: { label: "Industrie & Technik", mehrzahl: "Industrie & Technik", verlauf: ["#1B1D21", "#4A4F57", "#C2703D"] },
  museum: { label: "Museum & Denkmal", mehrzahl: "Museen & Gedenkorte", verlauf: ["#14202E", "#3E4E66", "#C8962E"] },
};

export const KATEGORIE_REIHENFOLGE: Kategorie[] = ["burg", "kirche", "stadt", "natur", "museum", "industrie"];
