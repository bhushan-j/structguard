import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import SectorsBackground from "@/components/backgrounds/SectorsBackground";
import ServiceMark from "@/components/ServiceMark";
import { AUDIENCES, SERVICE_LEAVES } from "@/content/nav";

export const metadata: Metadata = {
  title: "Who we serve | Structguard",
  description:
    "Pre-construction estimation, BIM coordination, and project controls for general contractors and subcontractors.",
};

export default function WhoWeServePage() {
  return (
    <main className="relative isolate">
      <SectorsBackground />
      <PageHeader
        title="Who we serve"
        lead="We work from the same drawings and specifications across bidding, coordination, and delivery—tailored to the team that holds the risk."
        actions={
          <Link href="/contact" className="sg-btn-primary">
            Request a proposal
          </Link>
        }
        compact
      />

      <section className="sg-section">
        <div className="sg-shell space-y-[var(--phi-space-5)]">
          {AUDIENCES.map((audience) => (
            <article key={audience.slug} id={audience.slug} className="sg-panel scroll-mt-36">
              <div className="sg-split sg-split-start items-start">
                <div className="flex items-center justify-center py-[var(--phi-space-2)]">
                  <ServiceMark slug={audience.slug} className="mx-auto !h-36 !max-w-[16rem]" />
                </div>
                <div>
                  <h2 className="sg-h2">{audience.title}</h2>
                  <p className="mt-[var(--phi-space-2)] font-medium text-ink">{audience.summary}</p>
                  {audience.body.map((paragraph) => (
                    <p key={paragraph} className="sg-body mt-[var(--phi-space-2)]">
                      {paragraph}
                    </p>
                  ))}
                  <h3 className="sg-h3 mt-[var(--phi-space-4)]">Relevant services</h3>
                  <ul className="sg-list mt-[var(--phi-space-2)]">
                    {audience.links.map((leafSlug) => {
                      const leaf = SERVICE_LEAVES.find((item) => item.slug === leafSlug);
                      if (!leaf) throw new Error(`Missing leaf ${leafSlug}`);
                      return (
                        <li key={leaf.slug}>
                          <Link href={`/services/${leaf.slug}`} className="group block">
                            <span className="font-medium text-ink transition-colors group-hover:text-accent">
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
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
