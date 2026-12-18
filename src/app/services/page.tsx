import Link from "next/link";
import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ServiceMark from "@/components/ServiceMark";
import { ENGAGEMENT_STEPS, SERVICES } from "@/content/nav";

export const metadata: Metadata = {
  title: "Services | Structguard",
  description:
    "Estimation, coordinated BIM, and project controls from the same drawing set—takeoff through clash detection to schedule and cost.",
};

export default function ServicesPage() {
  return (
    <main>
      <PageHeader title="Takeoff, models, and controls for the same project." compact />

      <nav className="sticky top-[var(--sg-chrome-top)] z-30" aria-label="On this page">
        <div className="sg-shell flex py-[var(--phi-space-2)]">
          <div className="sg-nav-pill flex overflow-x-auto">
            {SERVICES.map((service) => (
              <a key={service.slug} href={`#${service.slug}`} className="shrink-0 text-muted transition-colors">
                {service.title}
              </a>
            ))}
            <a href="#how-we-work" className="shrink-0 text-muted transition-colors">
              How we work
            </a>
          </div>
        </div>
      </nav>

      <section className="sg-section">
        <div className="sg-shell space-y-[var(--phi-space-5)]">
          {SERVICES.map((service) => (
            <article key={service.slug} id={service.slug} className="sg-panel scroll-mt-36">
              <div className="sg-split sg-split-start items-start">
                <div className="flex items-center justify-center py-[var(--phi-space-2)]">
                  <ServiceMark slug={service.slug} className="mx-auto" />
                </div>
                <div>
                  <h2 className="sg-h2">{service.title}</h2>
                  <p className="mt-[var(--phi-space-2)] font-medium text-ink">{service.headline}</p>
                  <p className="sg-body mt-[var(--phi-space-2)]">{service.story}</p>
                  <p className="sg-body mt-[var(--phi-space-2)]">{service.audience}</p>
                  <ul className="mt-[var(--phi-space-3)] grid sm:grid-cols-2 gap-y-[var(--phi-space-1)] sm:gap-x-[var(--phi-space-4)]">
                    {service.offerings.map((item) => (
                      <li key={item.name}>{item.name}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="how-we-work" className="scroll-mt-36 sg-section">
        <div className="sg-shell">
          <div className="flex flex-col gap-[var(--phi-space-3)] sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="sg-h2">How an engagement runs</h2>
              <p className="sg-body mt-2">
                Same steps for a takeoff, a model, or controls. Files come by email, not upload.
              </p>
            </div>
            <Link href="/contact" className="sg-btn-primary self-start sm:self-auto">
              Request a proposal
            </Link>
          </div>
          <div className="mt-[var(--phi-space-5)] grid gap-[var(--phi-space-4)] sm:grid-cols-2 lg:grid-cols-4">
            {ENGAGEMENT_STEPS.map((step) => (
              <div key={step.title} className="sg-panel">
                <h3 className="sg-h3">{step.title}</h3>
                <p className="sg-body mt-2">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
