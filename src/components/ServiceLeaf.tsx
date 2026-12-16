import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ServiceMark from "@/components/ServiceMark";
import { type ResolvedServiceLeaf } from "@/content/nav";

export default function ServiceLeaf({ data }: { data: ResolvedServiceLeaf }) {
  const { leaf, parent, offerings } = data;

  return (
    <>
      <PageHeader
        title={leaf.title}
        lead={leaf.summary}
        actions={
          <>
            <Link href="/contact" className="sg-btn-primary">
              Request a proposal
            </Link>
            <Link href={`/services#${parent.slug}`} className="sg-btn-secondary">
              All {parent.title.toLowerCase()} services
            </Link>
          </>
        }
      />

      <article className="sg-band-alt sg-section">
        <div className="sg-shell grid gap-[var(--phi-space-5)] lg:grid-cols-3">
          <aside className="sg-panel flex flex-col gap-[var(--phi-space-4)] self-start">
            <div className="flex items-center justify-center py-4">
              <ServiceMark slug={parent.slug} className="mx-auto" />
            </div>
            <div>
              <p className="sg-label">Who it is for</p>
              <p className="sg-body mt-2 text-ink/90">{leaf.audience}</p>
            </div>
          </aside>

          <div className="sg-panel lg:col-span-2">
            <h2 className="sg-h2">What we deliver</h2>
            <dl className="mt-[var(--phi-space-4)] grid gap-[var(--phi-space-4)] sm:grid-cols-2">
              {offerings.map((item) => (
                <div key={item.name} className="border-t border-line pt-[var(--phi-space-3)]">
                  <dt className="sg-h3">{item.name}</dt>
                  <dd className="sg-body mt-1.5">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </article>
    </>
  );
}
