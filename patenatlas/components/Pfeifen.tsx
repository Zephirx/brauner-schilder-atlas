/**
 * Neutraler Platzhalter statt fremder Fotos: ein stilisierter Orgelprospekt als SVG.
 * Aus dem `seed` (z. B. dem Slug) entsteht immer dasselbe, aber je Eintrag ein eigenes Bild.
 */
function zufall(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 1000) / 1000;
}

export function Pfeifen({ seed = "patenatlas", anzahl = 13, className = "", hell = false }: { seed?: string; anzahl?: number; className?: string; hell?: boolean }) {
  const r = zufall(seed);
  const breite = 100 / anzahl;
  const haelfte = Math.ceil(anzahl / 2);
  // Prospekt wie bei einer echten Orgel: spiegelsymmetrisch, Form je nach Seed
  const form = Math.floor(r() * 3); // 0 = Mitte hoch, 1 = Türme außen, 2 = Mitra (Spitze)
  const links = Array.from({ length: haelfte }, (_, i) => {
    const t = haelfte === 1 ? 1 : i / (haelfte - 1); // 0 außen → 1 Mitte
    const basis = form === 0 ? 0.45 + 0.55 * t : form === 1 ? 1 - 0.5 * Math.sin(t * Math.PI * 0.9) : 0.35 + 0.65 * t * t;
    return Math.max(0.3, Math.min(1, basis + (r() - 0.5) * 0.06));
  });
  const pfeifen = [...links, ...links.slice(0, anzahl - haelfte).reverse()];
  const metall = hell ? "#f7f4ed" : "#c0a16b";
  const schatten = hell ? "rgba(247,244,237,.55)" : "#8a6d3b";

  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" aria-hidden className={className}>
      {pfeifen.map((h, i) => {
        const x = i * breite + breite * 0.16;
        const w = breite * 0.68;
        const fuss = 7;
        const hoehe = h * 46;
        const y = 56 - fuss - hoehe;
        const mund = y + hoehe - Math.min(7, hoehe * 0.22);
        return (
          <g key={i}>
            {/* Körper */}
            <rect x={x} y={y} width={w} height={hoehe} fill={metall} opacity={0.92} />
            <rect x={x + w * 0.64} y={y} width={w * 0.16} height={hoehe} fill={schatten} opacity={0.3} />
            {/* Fuß: Kegel zur Windlade */}
            <path d={`M${x} ${y + hoehe} L${x + w * 0.42} 56 L${x + w * 0.58} 56 L${x + w} ${y + hoehe} Z`} fill={metall} opacity={0.75} />
            {/* Labium (Mund der Pfeife) */}
            <path d={`M${x + w * 0.15} ${mund + 2} L${x + w * 0.5} ${mund} L${x + w * 0.85} ${mund + 2}`} fill="none" stroke={schatten} strokeWidth={0.55} />
          </g>
        );
      })}
      <rect x="0" y="56" width="100" height="1.4" fill={schatten} opacity={0.6} />
    </svg>
  );
}
