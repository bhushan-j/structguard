import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import ServiceMark from "@/components/ServiceMark";
import { AUDIENCES, SERVICE_LEAVES } from "@/content/nav";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return AUDIENCES.map((audience) => ({ slug: audience.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const audience = AUDIENCES.find((item) => item.slug === slug);
  if (!audience) return {};
  return {
    title: `${audience.title} | Structguard`,
    description: audience.summary,
  };
}

export default async function AudiencePage({ params }: Props) {
  const { slug } = await params;
  const audience = AUDIENCES.find((item) => item.slug === slug);
  if (!audience) notFound();

  const [leadParagraph, ...detailParagraphs] = audience.body;

  return (
    <main>
      <PageHeader
        title={audience.title}
        lead={leadParagraph}
        actions={
          <>
            <Link href="/contact" className="sg-btn-primary">
              Request a proposal
            </Link>
            <Link href="/who-we-serve" className="sg-btn-secondary">
              All clients we serve
            </Link>
          </>
        }
        compact
      />

      <section className="sg-section">
        <div className="sg-shell sg-split">
          <div className="sg-panel space-y-[var(--phi-space-3)]">
            <ServiceMark slug={audience.slug} className="mx-auto !h-36 !max-w-[16rem]" />
            <h2 className="sg-h2">How we support your team</h2>
            {detailParagraphs.map((paragraph) => (
              <p key={paragraph} className="sg-prose">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="sg-panel">
            <h2 className="sg-h2">Relevant services</h2>
            <ul className="sg-list mt-[var(--phi-space-4)]">
              {audience.links.map((leafSlug) => {
                const leaf = SERVICE_LEAVES.find((item) => item.slug === leafSlug);
                if (!leaf) throw new Error(`Missing leaf ${leafSlug}`);
                return (
                  <li key={leaf.slug}>
                    <Link href={`/services/${leaf.slug}`} className="group block">
                      <span className="sg-h3 block transition-colors group-hover:text-accent">
                        {leaf.title}
                      </span>
                      <span className="sg-body mt-1 block">{leaf.summary}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
