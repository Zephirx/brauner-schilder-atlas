"use client";

import { useState } from "react";
import { IconHaken, IconTeilen } from "./Icons";

export function TeilenButton({ titel, text, className = "" }: { titel: string; text: string; className?: string }) {
  const [kopiert, setKopiert] = useState(false);
  async function teilen() {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: titel, text, url }); return; } catch { /* abgebrochen */ return; }
    }
    try { await navigator.clipboard.writeText(url); setKopiert(true); setTimeout(() => setKopiert(false), 2200); } catch {}
  }
  return (
    <button type="button" onClick={teilen}
      className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition ${className}`}>
      {kopiert ? <IconHaken size={18} strich={2} /> : <IconTeilen size={18} />}
      <span aria-live="polite">{kopiert ? "Link kopiert" : "Teilen"}</span>
    </button>
  );
}
