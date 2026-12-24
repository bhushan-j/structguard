"use client";

import { useEffect, useState } from "react";

type PaletteId = "current" | "structural";
type LayoutId = "current" | "phi";

const PALETTES: { id: PaletteId; label: string; hint: string }[] = [
  { id: "current", label: "Current", hint: "Live colors" },
  { id: "structural", label: "Structural φ", hint: "Color refinement" },
];

const LAYOUTS: { id: LayoutId; label: string; hint: string }[] = [
  { id: "current", label: "Current", hint: "Live sizes" },
  { id: "phi", label: "φ Geometry", hint: "Type · space · place" },
];

function applyPalette(id: PaletteId) {
  const root = document.documentElement;
  if (id === "current") root.removeAttribute("data-palette");
  else root.setAttribute("data-palette", id);
}

function applyLayout(id: LayoutId) {
  const root = document.documentElement;
  if (id === "current") root.removeAttribute("data-layout");
  else root.setAttribute("data-layout", id);
}

export default function DesignPreview() {
  const [palette, setPalette] = useState<PaletteId>("current");
  const [layout, setLayout] = useState<LayoutId>("current");
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const storedPalette = window.localStorage.getItem("palette-preview");
    const nextPalette: PaletteId = storedPalette === "structural" ? "structural" : "current";
    const storedLayout = window.localStorage.getItem("layout-preview");
    const nextLayout: LayoutId = storedLayout === "phi" ? "phi" : "current";
    setPalette(nextPalette);
    setLayout(nextLayout);
    applyPalette(nextPalette);
    applyLayout(nextLayout);
    const compact = window.matchMedia(
      "(max-width: 639px), (max-height: 500px) and (max-width: 932px)",
    ).matches;
    if (compact) setOpen(false);
  }, []);

  function selectPalette(next: PaletteId) {
    setPalette(next);
    applyPalette(next);
    if (next === "current") window.localStorage.removeItem("palette-preview");
    else window.localStorage.setItem("palette-preview", next);
  }

  function selectLayout(next: LayoutId) {
    setLayout(next);
    applyLayout(next);
    if (next === "current") window.localStorage.removeItem("layout-preview");
    else window.localStorage.setItem("layout-preview", next);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="sg-design-preview-chip fixed bottom-4 left-4 z-[80] rounded-full border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink shadow-lg"
      >
        Design preview
      </button>
    );
  }

  return (
    <div className="sg-design-preview fixed bottom-4 left-4 z-[80] w-[min(100vw-2rem,24rem)] rounded-2xl border border-line bg-card/95 p-3 shadow-xl backdrop-blur-md">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-text">Preview only</p>
          <p className="mt-0.5 text-sm font-semibold text-ink">Compare design systems</p>
          <p className="text-xs text-muted">Defaults stay Current until you apply.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-full px-2 py-1 text-xs font-medium text-muted hover:text-ink"
          aria-label="Collapse design preview"
        >
          Hide
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            Layout · sizes · placement
          </p>
          <div className="flex gap-1.5" role="group" aria-label="Layout preview">
            {LAYOUTS.map((option) => {
              const active = layout === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectLayout(option.id)}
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

        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Palette</p>
          <div className="flex gap-1.5" role="group" aria-label="Palette preview">
            {PALETTES.map((option) => {
              const active = palette === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectPalette(option.id)}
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
      </div>
    </div>
  );
}
