"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import type { EstimateSnapshot } from "@/components/EstimationCanvas";

const EstimationCanvas = dynamic(() => import("@/components/EstimationCanvas"), {
  ssr: false,
  loading: () => null,
});

const STAGES = [
  { at: 0.16, label: "Earthwork" },
  { at: 0.32, label: "Foundation" },
  { at: 0.48, label: "Structure" },
  { at: 0.64, label: "Envelope" },
  { at: 0.78, label: "MEP" },
  { at: 0.92, label: "Finishes" },
];

const IDLE: EstimateSnapshot = {
  progress: 0,
  cost: 0,
  area: 0,
  steel: 0,
  mep: 0,
};

function money(value: number) {
  return `$${value.toFixed(1)}M`;
}

function quantity(value: number) {
  return Math.round(value).toLocaleString("en-US");
}

export default function EstimationHero() {
  const [stats, setStats] = useState<EstimateSnapshot>(IDLE);

  const onProgress = useCallback((snapshot: EstimateSnapshot) => {
    setStats(snapshot);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="sg-hero-glow absolute inset-0" />
      <div className="sg-hero-visual absolute inset-y-0 right-0 z-10 opacity-45 sm:opacity-100">
        <EstimationCanvas onProgress={onProgress} />
      </div>
      <div className="sg-hero-stat absolute z-20 hidden md:block">
        <div className="sg-bento sg-hero-stat-card">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
            Sample takeoff
          </p>
          <p className="sg-hero-stat-value mt-1 font-semibold tabular-nums text-brand-text">
            {money(stats.cost)}
          </p>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-150 ease-out"
              style={{ width: `${Math.max(2, stats.progress * 100)}%` }}
            />
          </div>
          <p className="mt-1.5 text-[10px] tabular-nums text-muted">
            {Math.round(stats.progress * 100)}% quantified
          </p>
          <dl className="mt-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Floor area</dt>
              <dd className="font-medium tabular-nums text-accent">{quantity(stats.area)} sf</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Steel</dt>
              <dd className="font-medium tabular-nums text-accent">{quantity(stats.steel)} t</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">MEP run</dt>
              <dd className="font-medium tabular-nums text-accent">{quantity(stats.mep)} lf</dd>
            </div>
          </dl>
          <p className="mt-3 border-t border-line pt-3 text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
            {STAGES.filter((stage) => stats.progress >= stage.at).at(-1)?.label ?? "Site prep"}
          </p>
        </div>
      </div>
    </div>
  );
}
