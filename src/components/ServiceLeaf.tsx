import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ServiceMark from "@/components/ServiceMark";
import { type ResolvedServiceLeaf } from "@/content/nav";

export default function ServiceLeaf({ data }: { data: ResolvedServiceLeaf }) {
  const { leaf, parent, offerings } = data;

  return (
    <>
      <PageHeader
        eyebrow={parent.title}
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

      <article className="sg-band-alt py-12 lg:py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 lg:grid-cols-3">
          <aside className="sg-bento flex flex-col gap-6 self-start">
            <div className="sg-bento-inset flex items-center justify-center py-4">
              <ServiceMark slug={parent.slug} className="mx-auto" />
            </div>
            <div>
              <p className="sg-eyebrow">Who it is for</p>
              <p className="sg-body mt-2 text-ink/90">{leaf.audience}</p>
            </div>
          </aside>

          <div className="sg-bento lg:col-span-2">
            <h2 className="sg-h2">What we deliver</h2>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              {offerings.map((item) => (
                <div key={item.name} className="sg-bento-inset">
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
