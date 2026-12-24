import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  lead?: string;
  actions?: ReactNode;
  compact?: boolean;
};

export default function PageHeader({ title, lead, actions, compact = true }: PageHeaderProps) {
  return (
    <header className={`sg-shell sg-page-header ${compact ? "sg-page-header-compact" : ""}`}>
      <h1 className="sg-h1 sg-page-header-title max-w-3xl">{title}</h1>
      {lead ? <p className="sg-lead sg-page-header-lead max-w-2xl">{lead}</p> : null}
      {actions ? <div className="sg-page-header-actions flex flex-wrap items-center">{actions}</div> : null}
    </header>
  );
}
