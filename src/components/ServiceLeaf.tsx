import Link from "next/link";
import ServiceMark from "@/components/ServiceMark";
import { type ResolvedServiceLeaf } from "@/content/nav";

export default function ServiceLeaf({ data }: { data: ResolvedServiceLeaf }) {
  const { leaf, parent, offerings } = data;

  return (
    <article className="border-b border-line">
      <div className="mx-auto max-w-6xl px-6 py-14 lg:py-16">
        <div className="grid items-start gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <ServiceMark slug={parent.slug} />
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan">
              {parent.title}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">{leaf.title}</h1>
            {leaf.showAudience ? (
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink/85">
                <span className="font-medium text-ink">Who it is for. </span>
                {parent.audience}
              </p>
            ) : null}
          </div>
        </div>

        <h2 className="mt-10 text-sm font-semibold uppercase tracking-[0.14em] text-ink">What we deliver</h2>
        <ul className="mt-4 grid gap-x-8 gap-y-2 text-sm text-ink sm:grid-cols-2">
          {offerings.map((item) => (
            <li key={item.name} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" />
              {item.name}
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link
            href="/contact"
            className="inline-flex rounded-full bg-amber px-5 py-2.5 text-sm font-semibold text-on-amber"
          >
            Request a proposal
          </Link>
          <Link href={`/services#${parent.slug}`} className="text-sm font-medium text-cyan">
            {parent.title}
          </Link>
        </div>
      </div>
    </article>
  );
}
