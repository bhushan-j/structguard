import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  lead?: string;
  actions?: ReactNode;
  compact?: boolean;
};

export default function PageHeader({ title, lead, actions, compact = false }: PageHeaderProps) {
  return (
    <header className="relative overflow-hidden border-b border-line">
      <div className={`sg-shell sg-page-header relative z-10 ${compact ? "sg-page-header-compact" : ""}`}>
        <p className="sg-brand-mark">StructGuard</p>
        <h1 className="sg-h1 sg-page-header-title max-w-3xl">{title}</h1>
        {lead ? <p className="sg-lead sg-page-header-lead max-w-2xl">{lead}</p> : null}
        {actions ? <div className="sg-page-header-actions flex flex-wrap items-center">{actions}</div> : null}
      </div>
    </header>
  );
}
