import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { CONTACT, OFFICES } from "@/content/nav";

export const metadata: Metadata = {
  title: "About | Structguard",
  description: "Structguard Construction Services LLP: estimation, BIM, and project management.",
};

export default function AboutPage() {
  return (
    <main>
      <PageHeader
        title="Pre-construction support for infrastructure and buildings."
        actions={
          <>
            <Link href="/contact" className="sg-btn-primary">
              Request a proposal
            </Link>
            <Link href="/services" className="sg-btn-secondary">
              See services
            </Link>
          </>
        }
      />

      <section className="sg-band-alt sg-section">
        <div className="sg-shell grid gap-[var(--phi-space-5)] lg:grid-cols-3">
          <div className="sg-stack lg:col-span-2">
            <p className="sg-lead">
              Structguard Construction Services LLP is a pre-construction consulting practice. We
              produce quantity takeoffs, coordinated BIM models, and project controls so general
              contractors, subcontractors, and owners can bid and build with numbers they can check.
            </p>
            <p className="sg-prose">
              Every engagement starts from the files you already have—PDF plans, CAD drawings,
              specifications, native models, or point clouds—so estimates, models, and schedules
              stay tied to the same drawing set.
            </p>
            <p className="sg-prose">
              Our offices in{" "}
              {OFFICES.map((office) => `${office.city} (${office.country})`).join(" and ")} support
              bid schedules and active project delivery across residential, commercial, industrial,
              and civil infrastructure work.
            </p>
          </div>

          <aside className="sg-panel">
            <h2 className="sg-h2">Direct contact</h2>
            <dl className="mt-[var(--phi-space-4)] space-y-[var(--phi-space-3)] text-sm">
              <div>
                <dt className="sg-label">Email</dt>
                <dd className="mt-1 font-medium">
                  <a href={`mailto:${CONTACT.email}`} className="sg-link">
                    {CONTACT.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="sg-label">Phone (US)</dt>
                <dd className="mt-1 font-medium tabular-nums">
                  <a
                    href={CONTACT.phoneHref}
                    className="text-brand-text transition-colors hover:underline"
                  >
                    {CONTACT.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="sg-label">Offices</dt>
                <dd className="mt-1 text-ink">
                  {OFFICES.map((office) => `${office.city}, ${office.country}`).join("; ")}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </main>
  );
}
