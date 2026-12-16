import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { AUDIENCES, SERVICE_LEAVES } from "@/content/nav";

export const metadata: Metadata = {
  title: "Who we serve | Structguard",
  description:
    "Pre-construction estimation, BIM coordination, and project controls for general contractors, subcontractors, and owners.",
};

export default function WhoWeServePage() {
  return (
    <main>
      <PageHeader
        title="Who we serve"
        lead="We work from the same drawings and specifications across bidding, coordination, and delivery—tailored to the team that holds the risk."
        actions={
          <Link href="/contact" className="sg-btn-primary">
            Request a proposal
          </Link>
        }
      />

      <section className="sg-band-alt py-12 lg:py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 sm:grid-cols-3">
          {AUDIENCES.map((audience) => (
            <Link
              key={audience.slug}
              href={`/who-we-serve/${audience.slug}`}
              className="sg-bento-interactive group flex flex-col justify-between"
            >
              <div>
                <h2 className="sg-h2 transition-colors group-hover:text-brand-text">
                  {audience.title}
                </h2>
                <p className="sg-body mt-3">{audience.summary}</p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {audience.links.map((slug) => {
                  const title = SERVICE_LEAVES.find((leaf) => leaf.slug === slug)?.title;
                  if (!title) return null;
                  return (
                    <span
                      key={slug}
                      className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent"
                    >
                      {title}
                    </span>
                  );
                })}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
