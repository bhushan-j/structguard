import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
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
      />

      <section className="sg-band-alt py-12 lg:py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 lg:grid-cols-5">
          <div className="sg-bento space-y-5 lg:col-span-3">
            <h2 className="sg-h2">How we support your team</h2>
            {detailParagraphs.map((paragraph) => (
              <p key={paragraph} className="sg-prose">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="sg-bento lg:col-span-2">
            <h2 className="sg-h2">Relevant services</h2>
            <ul className="mt-6 space-y-3">
              {audience.links.map((leafSlug) => {
                const leaf = SERVICE_LEAVES.find((item) => item.slug === leafSlug);
                if (!leaf) throw new Error(`Missing leaf ${leafSlug}`);
                return (
                  <li key={leaf.slug}>
                    <Link
                      href={`/services/${leaf.slug}`}
                      className="sg-bento-inset group block transition-colors hover:border-brand/60"
                    >
                      <span className="sg-h3 block transition-colors group-hover:text-brand-text">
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
