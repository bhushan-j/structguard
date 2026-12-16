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

      <section className="sg-band-alt sg-section">
        <div className="sg-shell grid gap-[var(--phi-space-5)] sm:grid-cols-3">
          {AUDIENCES.map((audience) => (
            <Link
              key={audience.slug}
              href={`/who-we-serve/${audience.slug}`}
              className="sg-panel-link group"
            >
              <div>
                <h2 className="sg-h2 transition-colors group-hover:text-brand-text">
                  {audience.title}
                </h2>
                <p className="sg-body mt-3">{audience.summary}</p>
              </div>
              <p className="mt-[var(--phi-space-4)] text-sm text-muted">
                {audience.links
                  .map((slug) => SERVICE_LEAVES.find((leaf) => leaf.slug === slug)?.title)
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
