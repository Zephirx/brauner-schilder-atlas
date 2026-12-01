"use client";

import { useSearchParams } from "next/navigation";
import KarteLazy from "@/components/KarteLazy";
import type { SchildKurz } from "@/lib/schilder";

export function KarteMitFokus({ items }: { items: SchildKurz[] }) {
  const fokus = useSearchParams().get("schild");
  return <KarteLazy items={items} fokus={fokus} className="h-[70vh] min-h-[400px]" />;
}
