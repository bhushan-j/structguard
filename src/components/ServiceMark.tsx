"use client";

import { useEffect, useState, type CSSProperties } from "react";

function seconds(min: number, max: number, negative = false) {
  const value = (min + Math.random() * (max - min)).toFixed(2);
  return `${negative ? "-" : ""}${value}s`;
}

function useDrift(): CSSProperties {
  const [style, setStyle] = useState<CSSProperties>({});

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setStyle({
      "--mark-a": seconds(2.4, 4.8),
      "--mark-b": seconds(1.8, 3.8),
      "--mark-c": seconds(2.8, 5.2),
      "--mark-d": seconds(1.5, 3.2),
      "--mark-ad": seconds(0, 2.4, true),
      "--mark-bd": seconds(0, 1.8, true),
      "--mark-cd": seconds(0, 2.8, true),
      "--mark-dd": seconds(0, 1.4, true),
    } as CSSProperties);
  }, []);

  return style;
}

export default function ServiceMark({ slug, className = "" }: { slug: string; className?: string }) {
  const drift = useDrift();
  const frame = `h-44 w-full max-w-xs shrink-0 ${className}`;
  if (slug === "estimation") {
    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden style={drift}>
        <rect x="8" y="14" width="168" height="152" rx="4" className="stroke-line" />
        <path d="M24 46h136M24 70h100M24 94h124M24 118h80" className="stroke-muted" />
        <rect x="28" y="56" width="78" height="30" className="mark-fill fill-cyan/25" />
        <path d="M28 50v42M106 50v42" className="stroke-cyan" />
        <path className="mark-measure stroke-amber" d="M28 142h120" strokeWidth="2" />
        <path d="M28 136v12M148 136v12" className="stroke-amber" strokeWidth="2" />
        <text x="62" y="138" className="fill-amber text-[11px]">48'-6"</text>
        <g className="mark-row">
          <text x="188" y="40" className="fill-muted text-[11px]">Takeoff</text>
          <text x="188" y="64" className="fill-ink text-[11px]">Slab</text>
          <text x="250" y="64" className="fill-cyan text-[11px]">2,480 sf</text>
          <text x="188" y="86" className="fill-ink text-[11px]">Wall</text>
          <text x="250" y="86" className="fill-cyan text-[11px]">640 lf</text>
          <text x="188" y="108" className="fill-ink text-[11px]">Steel</text>
          <text x="250" y="108" className="fill-cyan text-[11px]">18.4 t</text>
          <text x="188" y="136" className="fill-amber text-[11px]">Sheet A-201</text>
        </g>
      </svg>
    );
  }

  if (slug === "bim") {
    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden style={drift}>
        <path d="M24 150V52l72-32 72 32v98" className="stroke-cyan" strokeWidth="1.5" />
        <path d="M24 52l72 32 72-32M96 84v66" className="stroke-cyan/40" />
        <path d="M48 150V78M144 150V78" className="stroke-cyan/50" />
        <g className="mark-duct">
          <rect x="40" y="96" width="128" height="12" rx="2" className="fill-amber/85" />
          <text x="78" y="106" className="fill-on-amber text-[9px]">DUCT</text>
        </g>
        <g className="mark-beam">
          <rect x="90" y="40" width="14" height="110" className="fill-cyan/75" />
        </g>
        <g className="mark-pipe">
          <rect x="36" y="118" width="140" height="6" rx="3" className="fill-muted" />
        </g>
        <circle cx="97" cy="102" r="14" className="mark-clash stroke-amber" strokeWidth="2" />
        <text x="176" y="48" className="fill-amber text-[12px]">Clash</text>
        <text x="176" y="68" className="fill-muted text-[11px]">Duct / column</text>
        <text x="176" y="92" className="fill-ink text-[11px]">Level 03</text>
        <text x="176" y="114" className="fill-muted text-[11px]">Clearance 2"</text>
      </svg>
    );
  }

  if (slug === "project-management") {
    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden style={drift}>
        <text x="16" y="22" className="fill-muted text-[11px]">Baseline</text>
        <text x="210" y="22" className="fill-amber text-[11px]">This week</text>
        <path d="M16 36h288" className="stroke-line" />
        <text x="16" y="62" className="fill-ink text-[11px]">Schedule</text>
        <rect x="92" y="50" width="150" height="12" rx="2" className="mark-gantt fill-cyan" />
        <path d="M92 56h150" className="stroke-muted" strokeDasharray="3 3" />
        <text x="16" y="92" className="fill-ink text-[11px]">Cost</text>
        <rect x="92" y="80" width="110" height="12" rx="2" className="mark-gantt mark-gantt-2 fill-cyan/70" />
        <text x="16" y="122" className="fill-ink text-[11px]">Change</text>
        <rect x="92" y="110" width="86" height="12" rx="2" className="mark-gantt mark-gantt-3 fill-amber" />
        <text x="16" y="152" className="fill-ink text-[11px]">Buyout</text>
        <rect x="92" y="140" width="128" height="12" rx="2" className="mark-gantt mark-gantt-4 fill-cyan/50" />
        <path className="mark-playhead stroke-amber" d="M92 44v116" strokeWidth="2" />
      </svg>
    );
  }

  return null;
}
