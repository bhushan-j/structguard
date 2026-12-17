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

      <nav
        className="sticky top-[3.25rem] z-30 border-b border-line bg-chrome sm:top-[6.35rem]"
        aria-label="On this page"
      >
        <div className="sg-shell flex gap-[var(--phi-space-4)] overflow-x-auto py-3 text-sm">
          {SERVICES.map((service) => (
            <a
              key={service.slug}
              href={`#${service.slug}`}
              className="shrink-0 text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              {service.title}
            </a>
          ))}
          <a
            href="#how-we-work"
            className="shrink-0 text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            How we work
          </a>
        </div>
      </nav>

      <section className="sg-section">
        <div className="sg-shell space-y-[var(--phi-space-5)]">
          {SERVICES.map((service) => (
            <article key={service.slug} id={service.slug} className="sg-panel scroll-mt-36">
              <div className="grid items-center gap-[var(--phi-space-5)] lg:grid-cols-3">
                <div className="flex items-center justify-center py-4">
                  <ServiceMark slug={service.slug} className="mx-auto" />
                </div>
                <div className="lg:col-span-2">
                  <h2 className="sg-h2">{service.title}</h2>
                  <p className="mt-2 text-lg font-medium text-ink">{service.headline}</p>
                  <p className="sg-body mt-2">{service.story}</p>
                  <p className="mt-2 text-sm text-ink/85">{service.audience}</p>
                  <ul className="sg-list mt-[var(--phi-space-4)] grid text-sm text-ink sm:grid-cols-2 sm:gap-x-[var(--phi-space-4)]">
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

      <section id="how-we-work" className="sg-band-alt scroll-mt-36 sg-section">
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
