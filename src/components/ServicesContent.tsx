import Link from "next/link";
import ServiceMark from "@/components/ServiceMark";
import ServicesBackground from "@/components/backgrounds/ServicesBackground";
import { ENGAGEMENT_STEPS, SERVICES } from "@/content/nav";

export default function ServicesContent({ showHeading = false }: { showHeading?: boolean }) {
  return (
    <div id="services" className="relative isolate scroll-mt-[var(--sg-chrome-top)]">
      <ServicesBackground />
      {showHeading ? (
        <header className="sg-shell sg-page-header sg-page-header-compact">
          <h2 className="sg-h1 sg-page-header-title max-w-3xl">
            Takeoff, models, and controls for the same project.
          </h2>
        </header>
      ) : null}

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
                  <ul className="mt-[var(--phi-space-3)] grid border-t border-line pt-[var(--phi-space-3)] sm:grid-cols-2 gap-y-2.5 sm:gap-x-[var(--phi-space-4)]">
                    {service.offerings.map((item) => (
                      <li
                        key={item.name}
                        className="flex items-start gap-2.5 text-[length:var(--phi-text-sm)] leading-snug text-ink"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[0.42rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                        />
                        <span>{item.name}</span>
                      </li>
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
    </div>
  );
}
