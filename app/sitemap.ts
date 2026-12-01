import type { MetadataRoute } from "next";
import { getAlleSchilder, getAutobahnen, getBundeslaender, istIndexierbar } from "@/lib/schilder";
import { absUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const statisch = ["/", "/karte/", "/autobahn/", "/bundesland/", "/schild-melden/"].map((p) => ({
    url: absUrl(p), changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.6,
  }));
  const autobahnen = getAutobahnen().map((a) => ({ url: absUrl(`/autobahn/${a.slug}/`), changeFrequency: "weekly" as const, priority: 0.7 }));
  const laender = getBundeslaender().filter((b) => b.anzahl > 0).map((b) => ({ url: absUrl(`/bundesland/${b.slug}/`), changeFrequency: "weekly" as const, priority: 0.7 }));
  const schilder = getAlleSchilder().filter(istIndexierbar).map((s) => ({
    url: absUrl(`/schild/${s.slug}/`),
    lastModified: s.zuletztGeprueft ?? undefined,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  return [...statisch, ...autobahnen, ...laender, ...schilder];
}
