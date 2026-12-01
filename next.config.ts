import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vollständig statischer Export (SSG) – Ausgabe landet in /out
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
