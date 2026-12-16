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
      <PageHeader
        eyebrow="Services"
        title="Takeoff, models, and controls for the same project."
        compact
      />

      <nav
        className="sticky top-[3.25rem] z-30 bg-bg/85 backdrop-blur-md sm:top-[6.35rem]"
        aria-label="On this page"
      >
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-6 py-3 text-sm">
          {SERVICES.map((service) => (
            <a
              key={service.slug}
              href={`#${service.slug}`}
              className="shrink-0 rounded-full border border-line bg-card/70 px-3.5 py-1.5 text-muted transition-colors hover:border-brand/60 hover:text-ink"
            >
              {service.title}
            </a>
          ))}
          <a
            href="#how-we-work"
            className="shrink-0 rounded-full border border-line bg-card/70 px-3.5 py-1.5 text-muted transition-colors hover:border-brand/60 hover:text-ink"
          >
            How we work
          </a>
        </div>
        <div className="sg-subtle-seam mx-auto max-w-6xl" aria-hidden />
      </nav>

      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-6xl space-y-6 px-6">
          {SERVICES.map((service) => (
            <article key={service.slug} id={service.slug} className="sg-bento scroll-mt-36">
              <div className="grid items-center gap-8 lg:grid-cols-3">
                <div className="sg-bento-inset flex items-center justify-center py-4">
                  <ServiceMark slug={service.slug} className="mx-auto" />
                </div>
                <div className="lg:col-span-2">
                  <div>
                    <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                      {service.title}
                    </h2>
                    <p className="mt-2 text-lg font-medium text-ink">{service.headline}</p>
                    <p className="sg-body mt-2">{service.story}</p>
                    <p className="mt-2 text-sm text-ink/85">{service.audience}</p>
                  </div>
                  <ul className="mt-6 grid gap-2.5 text-sm text-ink sm:grid-cols-2">
                    {service.offerings.map((item) => (
                      <li key={item.name} className="sg-bento-inset flex items-start gap-2.5 py-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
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

      <section id="how-we-work" className="sg-band-alt scroll-mt-36 py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ENGAGEMENT_STEPS.map((step) => (
              <div key={step.title} className="sg-bento">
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
