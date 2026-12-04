import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vollständig statischer Export – Ausgabe landet in /out
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
