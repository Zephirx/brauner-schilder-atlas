import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { alleSchilder, findeSchild } from "@/lib/data";
import { KATEGORIE_INFO } from "@/lib/kategorien";

export const alt = "Braunes Schild – Brauner-Schilder-Atlas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export function generateStaticParams() {
  return alleSchilder().map((s) => ({ autobahn: s.autobahn.toLowerCase(), slug: s.slug }));
}

export default async function OG({ params }: { params: Promise<{ autobahn: string; slug: string }> }) {
  const { autobahn, slug } = await params;
  const s = findeSchild(autobahn, slug)!;
  const [fraunces, inter] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Fraunces.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Inter.ttf")),
  ]);
  const [a, b, c] = KATEGORIE_INFO[s.kategorie].verlauf;
  const titelGroesse = s.titel.length > 34 ? 72 : s.titel.length > 22 ? 88 : 104;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fbf7f0", fontFamily: "Inter" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 64px 72px", width: 780 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#1f4fa3", color: "white", fontSize: 40, fontWeight: 500, borderRadius: 12, height: 64, minWidth: 92, padding: "0 18px", border: "4px solid white", boxShadow: "0 0 0 2px #1f4fa3" }}>
              {s.autobahn.slice(1)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", color: "#6e5a4b", fontSize: 24 }}>
              <span>{s.richtung ?? "Autobahn " + s.autobahn}</span>
              <span style={{ color: "#9a8878" }}>{s.tafeln[0] ? `km ${String(s.tafeln[0].km).replace(".", ",")}` : s.bundesland}</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#9a6f17", fontSize: 22, letterSpacing: 4, textTransform: "uppercase" }}>{KATEGORIE_INFO[s.kategorie].label}</span>
            <span style={{ fontFamily: "Fraunces", fontSize: titelGroesse, lineHeight: 0.98, color: "#3b2414", letterSpacing: -3, marginTop: 14 }}>{s.titel}</span>
            <span style={{ color: "#6e5a4b", fontSize: 28, marginTop: 18 }}>{s.ort} · {s.bundesland}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#3b2414", fontSize: 24 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: "#3b2414", border: "2px solid #fbf7f0", boxShadow: "0 0 0 2px #3b2414" }} />
            <span style={{ fontFamily: "Fraunces" }}>Brauner-Schilder-Atlas</span>
          </div>
        </div>
        <div style={{ display: "flex", flex: 1, background: `linear-gradient(150deg, ${a}, ${b} 70%, ${c})`, borderTopLeftRadius: 48, borderBottomLeftRadius: 48, alignItems: "center", justifyContent: "center", position: "relative" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 280, height: 190, background: "#6b3d1c", border: "8px solid #fbf7f0", borderRadius: 16, color: "#fbf7f0", fontSize: 26, fontWeight: 500, textAlign: "center", padding: 20, boxShadow: "0 30px 60px rgba(0,0,0,.35)" }}>
            {s.schildtext.length > 60 ? s.schildtext.slice(0, 57) + "…" : s.schildtext}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Fraunces", data: fraunces, weight: 600, style: "normal" }, { name: "Inter", data: inter, weight: 500, style: "normal" }] },
  );
}
