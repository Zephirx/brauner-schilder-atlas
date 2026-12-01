import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { alleSchilder, autobahnen } from "@/lib/data";

export const alt = "Brauner-Schilder-Atlas – Was steht auf dem braunen Schild?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default async function OG() {
  const fraunces = await readFile(join(process.cwd(), "assets/fonts/Fraunces.ttf"));
  const inter = await readFile(join(process.cwd(), "assets/fonts/Inter.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(180deg,#f8eedd 0%,#f4dcb2 55%,#e7b46a 100%)", fontFamily: "Inter", position: "relative" }}>
        <div style={{ position: "absolute", right: 120, top: 210, width: 200, height: 200, borderRadius: 200, background: "#fff1cf", boxShadow: "0 0 120px 60px rgba(246,207,122,.8)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 170, background: "#8b5530", borderTopLeftRadius: 600, borderTopRightRadius: 900 }} />
        <span style={{ color: "#9a6f17", fontSize: 24, letterSpacing: 6, textTransform: "uppercase" }}>Brauner-Schilder-Atlas</span>
        <div style={{ display: "flex", flexDirection: "column", fontFamily: "Fraunces", fontSize: 104, lineHeight: 0.95, color: "#3b2414", letterSpacing: -4 }}>
          <span>Was steht auf dem</span><span style={{ color: "#8a4f1f" }}>braunen Schild?</span>
        </div>
        <span style={{ color: "#fbf7f0", fontSize: 30, zIndex: 1 }}>{alleSchilder().length} Tafeln · {autobahnen().length} Autobahnen · Roadtrip-Planer</span>
      </div>
    ),
    { ...size, fonts: [{ name: "Fraunces", data: fraunces, weight: 600, style: "normal" }, { name: "Inter", data: inter, weight: 500, style: "normal" }] },
  );
}
