import type { Status } from "@/lib/schema";
import { STATUS_INFO } from "@/lib/data";

const STIL: Record<Status, string> = {
  aktiv_offiziell: "bg-wald text-creme",
  unklar: "border border-messing text-messing-dunkel bg-creme",
  vermutlich_beendet: "bg-creme-2 text-anthrazit-2",
  beendet: "bg-creme-2 text-anthrazit-2 line-through decoration-anthrazit-2/40",
};
const PUNKT: Record<Status, string> = {
  aktiv_offiziell: "bg-messing",
  unklar: "bg-messing",
  vermutlich_beendet: "bg-anthrazit-2/50",
  beendet: "bg-anthrazit-2/40",
};

export function StatusBadge({ status, className = "" }: { status: Status; className?: string }) {
  const info = STATUS_INFO[status];
  return (
    <span title={info.text} className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${STIL[status]} ${className}`}>
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${PUNKT[status]}`} />
      {info.label}
    </span>
  );
}
