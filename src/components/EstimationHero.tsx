"use client";

import { useEffect, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import type { EstimateSnapshot } from "@/components/EstimationCanvas";

const EstimationCanvas = dynamic(() => import("@/components/EstimationCanvas"), {
  ssr: false,
  loading: () => null,
});

const EMPTY: EstimateSnapshot = {
  progress: 0,
  phase: 0,
  phaseProgress: 0,
  elevation: 0,
  area: 0,
  concrete: 0,
  steel: 0,
  rebar: 0,
  glazing: 0,
  hvac: 0,
  electrical: 0,
  plumbing: 0,
  fire: 0,
};

const PHASES = ["Foundation", "Structure", "MEPF", "Enclosure"] as const;

const ROWS: {
  key: Exclude<keyof EstimateSnapshot, "progress" | "phase" | "phaseProgress">;
  label: string;
  unit: string;
  phases: readonly number[];
  elevation?: boolean;
}[] = [
  { key: "elevation", label: "Scan EL", unit: "m", elevation: true, phases: [0, 1, 2, 3] },
  { key: "area", label: "GFA", unit: "sf", phases: [1] },
  { key: "concrete", label: "Concrete", unit: "cy", phases: [0, 1] },
  { key: "steel", label: "Steel", unit: "t", phases: [1] },
  { key: "rebar", label: "Rebar", unit: "t", phases: [0, 1] },
  { key: "glazing", label: "Glazing", unit: "sf", phases: [3] },
  { key: "hvac", label: "HVAC", unit: "lf", phases: [2] },
  { key: "electrical", label: "Elec.", unit: "lf", phases: [2] },
  { key: "plumbing", label: "Plumbing", unit: "lf", phases: [2] },
  { key: "fire", label: "Fire", unit: "hd", phases: [2] },
];

function rowState(phases: readonly number[], phase: number, elevation?: boolean) {
  if (elevation) return "active";
  if (phase >= 4 || phases.every((p) => p < phase)) return "done";
  if (phases.includes(phase)) return phases.length === 4 ? "done" : "active";
  return "pending";
}

function formatValue(value: number, elevation?: boolean) {
  if (elevation) return `+${value.toFixed(1)}`;
  return Math.round(value).toLocaleString("en-US");
}

function EstimateBoard({ stats, peak }: { stats: EstimateSnapshot; peak: number }) {
  return (
    <aside
      className="sg-estimate-board"
      aria-hidden
      style={{
        opacity: 0.28 + peak * 0.72,
        transform: `scale(${0.92 + peak * 0.08})`,
      }}
    >
      <span className="sg-estimate-corner sg-estimate-corner-tl" aria-hidden />
      <span className="sg-estimate-corner sg-estimate-corner-br" aria-hidden />
      <span className="sg-estimate-scan-wrap" aria-hidden>
        <span key={stats.phase} className="sg-estimate-scan" />
      </span>
      <p className="sg-estimate-kicker">
        <span
          className={`sg-estimate-live${stats.progress >= 1 ? " is-done" : ""}`}
          aria-hidden
        />
        Estimation panel
      </p>
      <div className="sg-estimate-progress">
        <span key={stats.phase} className="sg-estimate-phase">
          {stats.phase >= 4 ? "Complete" : PHASES[stats.phase]}
        </span>
        <strong>{Math.round(stats.progress * 100)}%</strong>
      </div>
      <div className="sg-estimate-bar sg-estimate-bar-segmented">
        {PHASES.map((name, index) => {
          const isActive = stats.phase === index && stats.phaseProgress < 1;
          return (
            <i key={name}>
              <span
                className={isActive ? "is-active" : undefined}
                style={{
                  width:
                    stats.phase > index
                      ? "100%"
                      : stats.phase === index
                        ? `${Math.round(stats.phaseProgress * 100)}%`
                        : "0%",
                }}
              />
            </i>
          );
        })}
      </div>
      <dl className="sg-estimate-list">
        {ROWS.map((row, index) => (
          <div
            className="sg-estimate-row"
            data-state={rowState(row.phases, stats.phase, row.elevation)}
            style={{ "--row-index": index } as CSSProperties}
            key={row.key}
          >
            <dt>{row.label}</dt>
            <dd className="sg-estimate-qty">
              {formatValue(stats[row.key], row.elevation)}
            </dd>
            <dd className="sg-estimate-unit">{row.unit}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

export default function EstimationHero() {
  const [ready, setReady] = useState(false);
  const [stats, setStats] = useState(EMPTY);
  const [peak, setPeak] = useState(0);

  useEffect(() => {
    setReady(true);
  }, []);

  const handleProgress = (next: EstimateSnapshot) => {
    setStats(next);
    setPeak((prev) => (next.progress > prev ? next.progress : prev));
  };

  return (
    <>
      <div className="sg-hero-visual-wrap" aria-hidden>
        <div className="sg-hero-visual">
          {ready ? <EstimationCanvas onProgress={handleProgress} /> : null}
        </div>
      </div>
      <EstimateBoard stats={stats} peak={peak} />
    </>
  );
}
