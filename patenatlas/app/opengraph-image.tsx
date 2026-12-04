import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { alleEintraege } from "@/lib/data";

export const alt = "PatenAtlas – Werde Pate einer Orgelpfeife";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default async function OG() {
  const fraunces = await readFile(join(process.cwd(), "app/fonts/Fraunces.ttf"));
  const inter = await readFile(join(process.cwd(), "app/fonts/Inter.ttf"));
  const hoehen = [0.45, 0.6, 0.72, 0.84, 0.95, 1, 0.95, 0.84, 0.72, 0.6, 0.45];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#173c35", fontFamily: "Inter", position: "relative" }}>
        <div style={{ position: "absolute", right: 72, bottom: 72, display: "flex", alignItems: "flex-end", gap: 14 }}>
          {hoehen.map((h, i) => <div key={i} style={{ width: 26, height: 300 * h, borderRadius: 13, background: "#c0a16b" }} />)}
        </div>
        <span style={{ color: "#c0a16b", fontSize: 26, letterSpacing: 6, textTransform: "uppercase" }}>PatenAtlas</span>
        <div style={{ display: "flex", flexDirection: "column", fontFamily: "Fraunces", fontSize: 92, lineHeight: 1, color: "#f7f4ed", maxWidth: 680 }}>
          <span>Werde Pate einer</span><span style={{ color: "#c0a16b" }}>Orgelpfeife</span>
        </div>
        <span style={{ color: "#dce7de", fontSize: 28 }}>{alleEintraege().length} Patenschaften · Deutschland, Österreich, Schweiz</span>
      </div>
    ),
    { ...size, fonts: [{ name: "Fraunces", data: fraunces, weight: 500, style: "normal" }, { name: "Inter", data: inter, weight: 500, style: "normal" }] },
  );
}
