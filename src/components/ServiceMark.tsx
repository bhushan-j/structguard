export default function ServiceMark({ slug, className = "" }: { slug: string; className?: string }) {
  const frame = `h-44 w-full max-w-xs shrink-0 font-sans tabular-nums ${className}`;

  if (slug === "estimation") {
    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden>
        <rect x="8" y="14" width="168" height="152" rx="2" className="stroke-line" />
        <path d="M24 46h136M24 70h100M24 94h124M24 118h80" className="stroke-muted" />
        <rect x="28" y="56" width="78" height="30" className="fill-accent/20" />
        <path d="M28 50v42M106 50v42" className="stroke-accent" />
        <path className="stroke-brand" d="M28 142h120" strokeWidth="2" />
        <path d="M28 136v12M148 136v12" className="stroke-brand" strokeWidth="2" />
        <text x="62" y="138" className="fill-brand-text text-[11px] font-medium">{"48'-6\""}</text>
        <text x="188" y="40" className="fill-muted text-[11px]">Takeoff</text>
        <text x="188" y="64" className="fill-ink text-[11px]">Slab</text>
        <text x="250" y="64" className="fill-accent text-[11px] font-medium">2,480 sf</text>
        <text x="188" y="86" className="fill-ink text-[11px]">Wall</text>
        <text x="250" y="86" className="fill-accent text-[11px] font-medium">640 lf</text>
        <text x="188" y="108" className="fill-ink text-[11px]">Steel</text>
        <text x="250" y="108" className="fill-accent text-[11px] font-medium">18.4 t</text>
        <text x="188" y="136" className="fill-brand-text text-[11px] font-medium">Sheet A-201</text>
      </svg>
    );
  }

  if (slug === "bim") {
    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden>
        <path d="M24 150V52l72-32 72 32v98" className="stroke-accent" strokeWidth="1.5" />
        <path d="M24 52l72 32 72-32M96 84v66" className="stroke-accent/40" />
        <path d="M48 150V78M144 150V78" className="stroke-accent/50" />
        <rect x="40" y="96" width="128" height="12" rx="2" className="fill-brand/90" />
        <text x="78" y="106" className="fill-on-brand text-[9px] font-semibold">DUCT</text>
        <rect x="90" y="40" width="14" height="110" className="fill-accent/75" />
        <rect x="36" y="118" width="140" height="6" rx="2" className="fill-muted" />
        <circle cx="97" cy="102" r="14" className="stroke-brand" strokeWidth="2" />
        <text x="176" y="48" className="fill-brand-text text-[12px] font-medium">Clash</text>
        <text x="176" y="68" className="fill-muted text-[11px]">Duct / column</text>
        <text x="176" y="92" className="fill-ink text-[11px]">Level 03</text>
        <text x="176" y="114" className="fill-muted text-[11px]">{'Clearance 2"'}</text>
      </svg>
    );
  }

  if (slug === "project-management") {
    return (
      <svg className={frame} viewBox="0 0 320 180" fill="none" aria-hidden>
        <text x="16" y="22" className="fill-muted text-[11px]">Baseline</text>
        <text x="210" y="22" className="fill-brand-text text-[11px] font-medium">This week</text>
        <path d="M16 36h288" className="stroke-line" />
        <text x="16" y="62" className="fill-ink text-[11px]">Schedule</text>
        <rect x="92" y="50" width="150" height="12" rx="2" className="fill-accent" />
        <text x="16" y="92" className="fill-ink text-[11px]">Cost</text>
        <rect x="92" y="80" width="110" height="12" rx="2" className="fill-accent/70" />
        <text x="16" y="122" className="fill-ink text-[11px]">Change</text>
        <rect x="92" y="110" width="86" height="12" rx="2" className="fill-brand" />
        <text x="16" y="152" className="fill-ink text-[11px]">Buyout</text>
        <rect x="92" y="140" width="128" height="12" rx="2" className="fill-accent/50" />
        <path className="stroke-brand" d="M92 44v116" strokeWidth="2" />
      </svg>
    );
  }

  return null;
}
