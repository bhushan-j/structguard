import type { ReactNode } from "react";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  lead?: string;
  actions?: ReactNode;
  compact?: boolean;
};

export default function PageHeader({
  eyebrow,
  title,
  lead,
  actions,
  compact = false,
}: PageHeaderProps) {
  return (
    <header className="relative overflow-hidden">
      <div className="sg-hero-glow pointer-events-none absolute inset-0" aria-hidden />
      <div
        className={`relative z-10 mx-auto max-w-6xl px-6 ${
          compact ? "pt-10 pb-8 lg:pt-12 lg:pb-10" : "pt-12 pb-10 lg:pt-16 lg:pb-14"
        }`}
      >
        {eyebrow ? <p className="sg-eyebrow">{eyebrow}</p> : null}
        <h1 className={`sg-h1 max-w-3xl ${eyebrow ? "mt-3" : ""}`}>{title}</h1>
        {lead ? <p className="sg-lead mt-4 max-w-2xl">{lead}</p> : null}
        {actions ? <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div> : null}
      </div>
    </header>
  );
}
