import { IconInfo, IconHaken, IconWelterbe } from "./Icons";

export function UngeprueftBadge({ className = "" }: { className?: string }) {
  return (
    <span title="Einige Angaben sind noch nicht geprüft"
      className={`inline-flex items-center gap-1 rounded-full border border-dashed border-fg-3/60 px-2 py-0.5 text-[11px] font-medium text-fg-2 ${className}`}>
      <IconInfo size={12} /> ungeprüft
    </span>
  );
}

export function VerifiziertBadge({ className = "" }: { className?: string }) {
  return (
    <span title="In einer öffentlichen Quelle mit Kilometerangabe dokumentiert"
      className={`inline-flex items-center gap-1 rounded-full bg-gold/15 px-2 py-0.5 text-[11px] font-medium text-gold-fg ${className}`}>
      <IconHaken size={12} strich={2} /> belegt
    </span>
  );
}

export function WelterbeBadge({ className = "", hell = false }: { className?: string; hell?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${hell ? "bg-white/15 text-white backdrop-blur" : "bg-fg/[0.06] text-fg-2"} ${className}`}>
      <IconWelterbe size={12} /> Welterbe
    </span>
  );
}
