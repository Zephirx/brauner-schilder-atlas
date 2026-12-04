import type { MetadataRoute } from "next";
import { alleEintraege, eintragPfad } from "@/lib/data";
import { absUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const fest = ["/", "/orgelpfeifen/", "/orgelpfeife-verschenken/", "/patenschaft-melden/"].map((p) => ({
    url: absUrl(p), changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.7,
  }));
  return [
    ...fest,
    ...alleEintraege()
      .filter((e) => e.status !== "beendet")
      .map((e) => ({ url: absUrl(eintragPfad(e)), lastModified: e.geprueft_am, changeFrequency: "monthly" as const, priority: e.status === "aktiv_offiziell" ? 0.8 : 0.5 })),
  ];
}
