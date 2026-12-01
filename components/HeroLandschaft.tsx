/**
 * Eigene, vektorbasierte Landschafts-Illustration für den Hero (keine fremden Bilder, keine Schildergrafik).
 * Farben wechseln mit dem Theme: Tag = goldene Stunde, Nacht = Dämmerung mit Sternen.
 */
export function HeroLandschaft({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="himmel-tag" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8eedd" />
          <stop offset="0.45" stopColor="#f4dcb2" />
          <stop offset="0.75" stopColor="#eab874" />
        </linearGradient>
        <linearGradient id="himmel-nacht" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d0a12" />
          <stop offset="0.5" stopColor="#24161a" />
          <stop offset="0.78" stopColor="#6e3a1c" />
        </linearGradient>
        <radialGradient id="sonne" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff4d6" />
          <stop offset="0.55" stopColor="#f6cf7a" />
          <stop offset="1" stopColor="#f6cf7a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glut" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f3a24a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f3a24a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="strasse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a3a22" />
          <stop offset="1" stopColor="#1e130b" />
        </linearGradient>
      </defs>

      {/* Himmel */}
      <rect width="1600" height="1000" fill="url(#himmel-tag)" />
      <rect width="1600" height="1000" fill="url(#himmel-nacht)" className="opacity-0 transition-opacity duration-700 dark:opacity-100" />

      {/* Sterne (nur nachts) */}
      <g className="opacity-0 transition-opacity duration-700 dark:opacity-100" fill="#fbf7f0">
        {[[120, 90, 1.4], [260, 180, 1], [420, 70, 1.6], [610, 150, 1], [780, 60, 1.2], [930, 200, 0.9], [1080, 110, 1.5], [1250, 70, 1], [1400, 160, 1.3], [1520, 60, 1], [340, 260, 0.8], [1180, 250, 0.8], [700, 280, 0.7], [1470, 300, 0.9], [60, 300, 0.9]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} opacity={0.5 + (i % 3) * 0.2} />
        ))}
      </g>

      {/* Sonne */}
      <g className="hero-sonne">
        <circle cx="1130" cy="560" r="230" fill="url(#glut)" className="opacity-50 dark:opacity-90" />
        <circle cx="1130" cy="560" r="150" fill="url(#sonne)" className="dark:opacity-70" />
        <circle cx="1130" cy="560" r="78" fill="#fff1cf" className="dark:fill-[#f7b866]" />
      </g>

      {/* Vögel */}
      <g fill="none" stroke="#3b2414" strokeWidth="2.2" strokeLinecap="round" className="opacity-50 dark:stroke-[#fbf7f0] dark:opacity-30">
        <path d="M1290 420q12-10 22 0q10-10 22 0" />
        <path d="M1340 392q8-7 15 0q7-7 15 0" />
        <path d="M1385 432q9-8 17 0q8-8 17 0" />
      </g>

      {/* Ferne Berge */}
      <path d="M0 640 L120 590 L230 615 L360 548 L470 600 L600 560 L720 610 L860 575 L990 620 L1110 580 L1260 612 L1380 570 L1500 600 L1600 585 L1600 1000 L0 1000Z"
        className="fill-[#dcae80] dark:fill-[#3d2618]" />
      {/* Mittlere Hügel */}
      <path d="M0 700 C 160 650, 300 690, 430 660 S 700 610, 860 660 S 1160 700, 1320 655 S 1520 640, 1600 660 L1600 1000 L0 1000Z"
        className="fill-[#c08550] dark:fill-[#2c1b11]" />
      {/* Pappeln */}
      <g className="fill-[#8a5a30] dark:fill-[#20140c]">
        {[[300, 668, 1], [322, 671, 0.8], [1380, 650, 1.1], [1404, 652, 0.85], [760, 640, 0.7]].map(([x, y, s], i) => (
          <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0 0 C -9 -20, -9 -52, 0 -72 C 9 -52, 9 -20, 0 0Z" />
        ))}
      </g>
      {/* Nahe Hügel */}
      <path d="M0 790 C 200 730, 380 770, 560 745 S 820 700, 980 720 S 1300 780, 1600 730 L1600 1000 L0 1000Z"
        className="fill-[#8b5530] dark:fill-[#1f130b]" />

      {/* Straße – Perspektive zum Fluchtpunkt */}
      <path d="M560 1000 C 700 880, 860 790, 975 722 L 990 722 C 920 800, 860 890, 1000 1000Z" fill="url(#strasse)" className="dark:opacity-90" />
      <path d="M560 1000 C 700 880, 860 790, 975 722" fill="none" stroke="#fbf7f0" strokeWidth="3" strokeOpacity="0.7" />
      <path d="M1000 1000 C 860 890, 920 800, 990 722" fill="none" stroke="#fbf7f0" strokeWidth="3" strokeOpacity="0.7" />
      <path className="hero-mittelstreifen" d="M780 1000 C 800 900, 870 800, 982 722" fill="none" stroke="#c8962e" strokeWidth="5" strokeDasharray="34 30" strokeLinecap="round" />

      {/* Neutrale braune Tafel am Straßenrand (ohne Motiv) */}
      <g transform="translate(1065 760)">
        <rect x="6" y="40" width="5" height="62" className="fill-[#5c5148]" />
        <rect x="78" y="40" width="5" height="62" className="fill-[#5c5148]" />
        <rect x="-6" y="-6" width="102" height="68" rx="5" fill="#fbf7f0" />
        <rect x="-2" y="-2" width="94" height="60" rx="3" fill="#6b3d1c" />
        <path d="M10 44 L30 22 L42 34 L54 18 L80 44" fill="none" stroke="#fbf7f0" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" opacity="0.9" />
      </g>

      {/* Vordergrund */}
      <path d="M0 900 C 180 860, 380 900, 520 880 C 600 870, 560 1000, 560 1000 L0 1000Z" className="fill-[#3b2414] dark:fill-[#120c07]" />
      <path d="M1000 1000 C 1040 930, 1180 880, 1340 890 S 1560 860, 1600 870 L1600 1000Z" className="fill-[#3b2414] dark:fill-[#120c07]" />
    </svg>
  );
}
