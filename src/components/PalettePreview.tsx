"use client";

import { useEffect, useState } from "react";

type PaletteId = "current" | "structural";

const OPTIONS: { id: PaletteId; label: string; hint: string }[] = [
  { id: "current", label: "Current", hint: "Live site tokens" },
  { id: "structural", label: "Structural φ", hint: "Closest φ refinement" },
];

function applyPalette(id: PaletteId) {
  const root = document.documentElement;
  if (id === "current") root.removeAttribute("data-palette");
  else root.setAttribute("data-palette", id);
}

export default function PalettePreview() {
  const [palette, setPalette] = useState<PaletteId>("current");
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const stored = window.localStorage.getItem("palette-preview");
    const next: PaletteId = stored === "structural" ? "structural" : "current";
    setPalette(next);
    applyPalette(next);
  }, []);

  function select(next: PaletteId) {
    setPalette(next);
    applyPalette(next);
    if (next === "current") window.localStorage.removeItem("palette-preview");
    else window.localStorage.setItem("palette-preview", next);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 z-[80] rounded-full border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink shadow-lg"
      >
        Palette preview
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 z-[80] w-[min(100vw-2rem,22rem)] rounded-2xl border border-line bg-card/95 p-3 shadow-xl backdrop-blur-md">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-text">Preview only</p>
          <p className="mt-0.5 text-sm font-semibold text-ink">Compare palettes</p>
          <p className="text-xs text-muted">Default stays Current until you choose to apply.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-full px-2 py-1 text-xs font-medium text-muted hover:text-ink"
          aria-label="Collapse palette preview"
        >
          Hide
        </button>
      </div>
      <div className="flex gap-1.5" role="group" aria-label="Palette preview">
        {OPTIONS.map((option) => {
          const active = palette === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => select(option.id)}
              className={`flex-1 rounded-xl border px-3 py-2.5 text-left transition ${
                active
                  ? "border-brand bg-brand/10 text-ink"
                  : "border-line bg-card text-muted hover:border-brand/40 hover:text-ink"
              }`}
            >
              <span className="block text-sm font-semibold">{option.label}</span>
              <span className="mt-0.5 block text-[11px] leading-snug opacity-80">{option.hint}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
