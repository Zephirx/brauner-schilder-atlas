import type { SVGProps } from "react";
import type { Kategorie } from "@/lib/schema";

type P = SVGProps<SVGSVGElement> & { size?: number; strich?: number };

function Svg({ size = 24, strich = 1.5, children, ...rest }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strich}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden {...rest}>
      {children}
    </svg>
  );
}

/* ─────────── Eigene Kategorie-Icons (Linienstil, frei gezeichnet) ─────────── */

export const IconBurg = (p: P) => (
  <Svg {...p}>
    <path d="M3 21V9h1.5V7.5H6V9h1.5V7.5H9V9h1v12" />
    <path d="M14 21V9h1V7.5h1.5V9H18V7.5h1.5V9H21v12" />
    <path d="M10 21v-6.5h4V21" />
    <path d="M10 14.5V12h4v2.5" />
    <path d="M2 21h20" />
    <path d="M11 21v-2.5a1 1 0 0 1 2 0V21" />
    <path d="M6 12.5v1.5M18 12.5v1.5" />
  </Svg>
);

export const IconKirche = (p: P) => (
  <Svg {...p}>
    <path d="M12 2v3M10.8 3.2h2.4" />
    <path d="M12 5l-2.5 5h5L12 5z" />
    <path d="M9.5 10v11M14.5 10v11" />
    <path d="M14.5 13.5L21 11v10" />
    <path d="M9.5 13.5L3 11v10" />
    <path d="M2 21h20" />
    <path d="M11 21v-3a1 1 0 0 1 2 0v3" />
    <path d="M12 13.2v1.6" />
  </Svg>
);

export const IconNatur = (p: P) => (
  <Svg {...p}>
    <path d="M2 20l6.5-11 3.2 5.4" />
    <path d="M8 20l6-10 8 10" />
    <path d="M13 11.7l1-1.7 1.8 2.3-1.3.8-1.5-1.4z" />
    <circle cx="18" cy="5" r="2" />
    <path d="M2 20h20" />
    <path d="M5.2 14.6l1.6.9 1.7-1" />
  </Svg>
);

export const IconStadt = (p: P) => (
  <Svg {...p}>
    <path d="M2 21V11l3.5-4L9 11v10" />
    <path d="M9 21v-8l3-3.5 3 3.5v8" />
    <path d="M15 21V9.5L18.5 5 22 9.5V21" />
    <path d="M2 21h20" />
    <path d="M4.5 13.5h2M4.5 16.5h2M18.5 11.5v1.5M17.2 15.5h2.6M11.2 15h1.6" />
    <path d="M11 21v-2.5h2V21" />
  </Svg>
);

export const IconIndustrie = (p: P) => (
  <Svg {...p}>
    <path d="M5 21L8.5 4h3L15 21" />
    <path d="M6.6 13h8.8M7.6 8.5h5.8" />
    <path d="M7.1 15.5l6.8-5.5M7.6 10.5l6.3 5" />
    <circle cx="10" cy="4" r="1.6" />
    <path d="M15 21v-6h7v6" />
    <path d="M17 15v-3M20 15v-4" />
    <path d="M2 21h20" />
  </Svg>
);

export const IconMuseum = (p: P) => (
  <Svg {...p}>
    <path d="M2.5 8.5L12 3l9.5 5.5" />
    <path d="M3.5 8.5h17" />
    <path d="M5 11v7M9.7 11v7M14.3 11v7M19 11v7" />
    <path d="M4 10.5h16M3.5 18.5h17" />
    <path d="M2 21h20" />
  </Svg>
);

export const KATEGORIE_ICON: Record<Kategorie, (p: P) => React.ReactElement> = {
  burg: IconBurg,
  kirche: IconKirche,
  natur: IconNatur,
  stadt: IconStadt,
  industrie: IconIndustrie,
  museum: IconMuseum,
};

export function KategorieIcon({ kategorie, ...p }: P & { kategorie: Kategorie }) {
  const I = KATEGORIE_ICON[kategorie];
  return <I {...p} />;
}

/* ─────────── UI-Icons ─────────── */
export const IconSuche = (p: P) => <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.8-3.8" /></Svg>;
export const IconPfeil = (p: P) => <Svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;
export const IconPfeilLinks = (p: P) => <Svg {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></Svg>;
export const IconSonne = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Svg>;
export const IconMond = (p: P) => <Svg {...p}><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></Svg>;
export const IconKarte = (p: P) => <Svg {...p}><path d="M9 4L3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5L9 4z" /><path d="M9 4v13.5M15 6.5V20" /></Svg>;
export const IconRoute = (p: P) => <Svg {...p}><circle cx="6" cy="19" r="2.2" /><circle cx="18" cy="5" r="2.2" /><path d="M8.2 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.8" /></Svg>;
export const IconTeilen = (p: P) => <Svg {...p}><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5" /><path d="M5 12.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6.5" /></Svg>;
export const IconHaken = (p: P) => <Svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>;
export const IconX = (p: P) => <Svg {...p}><path d="M6 6l12 12M18 6L6 18" /></Svg>;
export const IconPin = (p: P) => <Svg {...p}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Svg>;
export const IconUhr = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></Svg>;
export const IconTicket = (p: P) => <Svg {...p}><path d="M3 8.5V6.5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2a3.5 3.5 0 0 0 0 7v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a3.5 3.5 0 0 0 0-7z" /><path d="M14.5 5.5v13" strokeDasharray="1.5 2" /></Svg>;
export const IconAuto = (p: P) => <Svg {...p}><path d="M4 16.5V12l2-5h12l2 5v4.5" /><path d="M3 16.5h18v2.5H3z" /><circle cx="7.5" cy="14" r="1" /><circle cx="16.5" cy="14" r="1" /></Svg>;
export const IconInfo = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.6v.4" /></Svg>;
export const IconMenue = (p: P) => <Svg {...p}><path d="M4 7h16M4 12h16M4 17h10" /></Svg>;
export const IconListe = (p: P) => <Svg {...p}><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r=".8" /><circle cx="4.5" cy="12" r=".8" /><circle cx="4.5" cy="18" r=".8" /></Svg>;
export const IconFilter = (p: P) => <Svg {...p}><path d="M4 5h16l-6 7.5V19l-4 2v-8.5L4 5z" /></Svg>;
export const IconFrage = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.3" /></Svg>;
export const IconStern = (p: P) => <Svg {...p}><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z" /></Svg>;
export const IconKamera = (p: P) => <Svg {...p}><path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13.5" r="3.5" /></Svg>;
export const IconWelterbe = (p: P) => (
  <Svg {...p}><rect x="3" y="3" width="18" height="18" rx="2.5" transform="rotate(45 12 12)" /><circle cx="12" cy="12" r="3.5" /></Svg>
);
