import type { MetadataRoute } from "next";
import { alleSchilder, autobahnen, bundeslaender, schildPfad } from "@/lib/data";
import { absUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const fest = ["/", "/karte/", "/autobahnen/", "/bundesland/", "/quiz/", "/schild-melden/"].map((p) => ({ url: absUrl(p), changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.6 }));
  return [
    ...fest,
    ...autobahnen().map((a) => ({ url: absUrl(`/${a.slug}/`), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...bundeslaender().filter((b) => b.anzahl).map((b) => ({ url: absUrl(`/bundesland/${b.slug}/`), changeFrequency: "weekly" as const, priority: 0.6 })),
    ...alleSchilder().map((s) => ({ url: absUrl(schildPfad(s)), changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
