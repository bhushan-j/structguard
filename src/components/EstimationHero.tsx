"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { EstimateSnapshot } from "@/components/EstimationCanvas";

const EstimationCanvas = dynamic(() => import("@/components/EstimationCanvas"), {
  ssr: false,
  loading: () => null,
});

const EMPTY: EstimateSnapshot = {
  progress: 0,
  cost: 0,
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

const ROWS: {
  key: keyof EstimateSnapshot;
  label: string;
  unit: string;
  money?: boolean;
}[] = [
  { key: "cost", label: "Cost", unit: "M", money: true },
  { key: "area", label: "GFA", unit: "sf" },
  { key: "concrete", label: "Concrete", unit: "cy" },
  { key: "steel", label: "Steel", unit: "t" },
  { key: "rebar", label: "Rebar", unit: "t" },
  { key: "glazing", label: "Glazing", unit: "sf" },
  { key: "hvac", label: "HVAC", unit: "lf" },
  { key: "electrical", label: "Elec.", unit: "lf" },
  { key: "plumbing", label: "Plumbing", unit: "lf" },
  { key: "fire", label: "Fire", unit: "hd" },
];

function formatValue(value: number, money?: boolean) {
  if (money) return value.toFixed(1);
  return Math.round(value).toLocaleString("en-US");
}

function EstimateBoard({ stats }: { stats: EstimateSnapshot }) {
  return (
    <aside
      className="sg-estimate-board"
      aria-hidden
      style={{
        opacity: 0.28 + stats.progress * 0.72,
        transform: `scale(${0.92 + stats.progress * 0.08})`,
      }}
    >
      <p className="sg-estimate-kicker">Estimation panel</p>
      <div className="sg-estimate-progress">
        <span>Completion</span>
        <strong>{Math.round(stats.progress * 100)}%</strong>
      </div>
      <div className="sg-estimate-bar">
        <span style={{ width: `${Math.round(stats.progress * 100)}%` }} />
      </div>
      <dl className="sg-estimate-list">
        {ROWS.map((row) => (
          <div className="sg-estimate-row" key={row.key}>
            <dt>{row.label}</dt>
            <dd className="sg-estimate-qty">
              {row.money ? "$" : null}
              {formatValue(stats[row.key], row.money)}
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

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <>
      <div className="sg-hero-visual-wrap" aria-hidden>
        <div className="sg-hero-visual">
          {ready ? <EstimationCanvas onProgress={setStats} /> : null}
        </div>
        <div className="sg-hero-scrim" />
      </div>
      <EstimateBoard stats={stats} />
    </>
  );
}
