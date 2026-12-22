"use client";

import { useEffect, useState, type CSSProperties } from "react";

function seconds(min: number, max: number, negative = false) {
  const value = (min + Math.random() * (max - min)).toFixed(2);
  return `${negative ? "-" : ""}${value}s`;
}

function useDrift(): CSSProperties {
  const [style, setStyle] = useState<CSSProperties>({});

  useEffect(() => {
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
  const frame = `h-44 w-full max-w-xs shrink-0 font-sans tabular-nums ${className}`;

  if (slug === "estimation") {
    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden style={drift}>
        <rect x="8" y="14" width="168" height="152" rx="2" className="stroke-line" />
        <path d="M24 46h136M24 70h100M24 94h124M24 118h80" className="stroke-muted" />
        <rect x="28" y="56" width="78" height="30" className="mark-fill fill-accent/20" />
        <path d="M28 50v42M106 50v42" className="stroke-accent" />
        <path className="mark-measure stroke-brand" d="M28 142h120" strokeWidth="2" />
        <path d="M28 136v12M148 136v12" className="stroke-brand" strokeWidth="2" />
        <text x="62" y="138" className="fill-brand-text text-[11px] font-medium">{"48'-6\""}</text>
        <g className="mark-row">
          <text x="188" y="40" className="fill-muted text-[11px]">Takeoff</text>
          <text x="188" y="64" className="fill-ink text-[11px]">Slab</text>
          <text x="250" y="64" className="fill-accent text-[11px] font-medium">2,480 sf</text>
          <text x="188" y="86" className="fill-ink text-[11px]">Wall</text>
          <text x="250" y="86" className="fill-accent text-[11px] font-medium">640 lf</text>
          <text x="188" y="108" className="fill-ink text-[11px]">Steel</text>
          <text x="250" y="108" className="fill-accent text-[11px] font-medium">18.4 t</text>
          <text x="188" y="136" className="fill-brand-text text-[11px] font-medium">Sheet A-201</text>
        </g>
      </svg>
    );
  }

  if (slug === "bim") {
    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden style={drift}>
        <path d="M24 150V52l72-32 72 32v98" className="stroke-accent" strokeWidth="1.5" />
        <path d="M24 52l72 32 72-32M96 84v66" className="stroke-accent/40" />
        <path d="M48 150V78M144 150V78" className="stroke-accent/50" />
        <g className="mark-duct">
          <rect x="40" y="96" width="128" height="12" rx="2" className="fill-brand/90" />
          <text x="78" y="106" className="fill-on-brand text-[9px] font-semibold">DUCT</text>
        </g>
        <g className="mark-beam">
          <rect x="90" y="40" width="14" height="110" className="fill-accent/75" />
        </g>
        <g className="mark-pipe">
          <rect x="36" y="118" width="140" height="6" rx="2" className="fill-muted" />
        </g>
        <circle cx="97" cy="102" r="14" className="mark-clash stroke-brand" strokeWidth="2" />
        <text x="176" y="48" className="fill-brand-text text-[12px] font-medium">Clash</text>
        <text x="176" y="68" className="fill-muted text-[11px]">Duct / column</text>
        <text x="176" y="92" className="fill-ink text-[11px]">Level 03</text>
        <text x="176" y="114" className="fill-muted text-[11px]">{'Clearance 2"'}</text>
      </svg>
    );
  }

  if (slug === "general-contractors") {
    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden style={drift}>
        <path d="M36 150h120V62l-24-18H60L36 62v88Z" className="stroke-accent" strokeWidth="1.5" />
        <path d="M60 150V78h48v72M84 94h24M84 114h24M84 134h24" className="stroke-accent/45" />
        <rect x="72" y="44" width="32" height="18" className="stroke-muted" />
        <path d="M176 150H292" className="stroke-line" />
        <path d="M248 150V32h6v118" className="stroke-brand" strokeWidth="2" />
        <path className="mark-crane stroke-brand" d="M251 36h64" strokeWidth="2" />
        <g className="mark-hook">
          <path d="M310 36v40" className="stroke-brand" strokeWidth="1.5" />
          <rect x="300" y="74" width="20" height="12" rx="1" className="fill-accent/80" />
        </g>
        <text x="188" y="24" className="fill-brand-text text-[11px] font-medium">Bid pkg</text>
        <g className="mark-row">
          <text x="188" y="168" className="fill-muted text-[11px]">GC · site</text>
        </g>
      </svg>
    );
  }

  if (slug === "subcontractors") {
    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden style={drift}>
        <text x="24" y="28" className="fill-muted text-[11px]">Trade package</text>
        <rect x="24" y="44" width="272" height="36" rx="2" className="stroke-line" />
        <rect x="36" y="54" width="88" height="16" rx="2" className="mark-pipe fill-accent/70" />
        <text x="48" y="66" className="fill-on-brand text-[9px] font-semibold">STEEL</text>
        <rect x="24" y="92" width="272" height="36" rx="2" className="stroke-line" />
        <rect x="72" y="102" width="110" height="16" rx="2" className="mark-duct fill-brand/90" />
        <text x="96" y="114" className="fill-on-brand text-[9px] font-semibold">MEP</text>
        <rect x="24" y="140" width="272" height="24" rx="2" className="stroke-line" />
        <rect x="48" y="146" width="70" height="12" rx="2" className="mark-gantt fill-accent/50" />
        <text x="210" y="28" className="fill-brand-text text-[11px] font-medium">Scope</text>
      </svg>
    );
  }

  if (slug === "owners") {
    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden style={drift}>
        <path d="M40 150V70l56-32 56 32v80" className="stroke-accent" strokeWidth="1.5" />
        <path d="M64 150V88h64v62" className="stroke-accent/40" />
        <path d="M76 110h16M76 126h16M108 110h16M108 126h16" className="stroke-muted" />
        <circle cx="96" cy="70" r="8" className="mark-clash stroke-brand" strokeWidth="2" />
        <text x="176" y="48" className="fill-muted text-[11px]">Budget</text>
        <rect x="176" y="58" width="120" height="12" rx="2" className="mark-fill fill-accent/30" />
        <rect x="176" y="58" width="120" height="12" rx="2" className="stroke-line" />
        <text x="176" y="96" className="fill-muted text-[11px]">Schedule</text>
        <rect x="176" y="106" width="92" height="12" rx="2" className="mark-gantt fill-brand" />
        <path className="mark-playhead stroke-brand" d="M176 50v84" strokeWidth="2" />
        <text x="176" y="148" className="fill-brand-text text-[11px] font-medium">Owner report</text>
      </svg>
    );
  }

  if (slug === "project-management") {

    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden style={drift}>
        <text x="16" y="22" className="fill-muted text-[11px]">Baseline</text>
        <text x="210" y="22" className="fill-brand-text text-[11px] font-medium">This week</text>
        <path d="M16 36h288" className="stroke-line" />
        <text x="16" y="62" className="fill-ink text-[11px]">Schedule</text>
        <rect x="92" y="50" width="150" height="12" rx="2" className="mark-gantt fill-accent" />
        <path d="M92 56h150" className="stroke-muted" strokeDasharray="3 3" />
        <text x="16" y="92" className="fill-ink text-[11px]">Cost</text>
        <rect x="92" y="80" width="110" height="12" rx="2" className="mark-gantt mark-gantt-2 fill-accent/70" />
        <text x="16" y="122" className="fill-ink text-[11px]">Change</text>
        <rect x="92" y="110" width="86" height="12" rx="2" className="mark-gantt mark-gantt-3 fill-brand" />
        <text x="16" y="152" className="fill-ink text-[11px]">Buyout</text>
        <rect x="92" y="140" width="128" height="12" rx="2" className="mark-gantt mark-gantt-4 fill-accent/50" />
        <path className="mark-playhead stroke-brand" d="M92 44v116" strokeWidth="2" />
      </svg>
    );
  }

  return null;
}
