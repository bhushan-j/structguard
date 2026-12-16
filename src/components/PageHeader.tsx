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
      <div className={`sg-shell sg-page-header relative z-10 ${compact ? "sg-page-header-compact" : ""}`}>
        {eyebrow ? <p className="sg-eyebrow">{eyebrow}</p> : null}
        <h1 className={`sg-h1 max-w-3xl ${eyebrow ? "sg-page-header-title" : ""}`}>{title}</h1>
        {lead ? <p className="sg-lead sg-page-header-lead max-w-2xl">{lead}</p> : null}
        {actions ? <div className="sg-page-header-actions flex flex-wrap items-center">{actions}</div> : null}
      </div>
    </header>
  );
}
