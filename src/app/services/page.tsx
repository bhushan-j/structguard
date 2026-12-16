import Link from "next/link";
import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import ServiceMark from "@/components/ServiceMark";
import { ENGAGEMENT_STEPS, SERVICE_LEAVES, SERVICES } from "@/content/nav";

export const metadata: Metadata = {
  title: "Services | Structguard",
  description:
    "Estimation, coordinated BIM, and project controls from the same drawing set—takeoff through clash detection to schedule and cost.",
};

export default function ServicesPage() {
  return (
    <main>
      <header className="border-b border-line">
        <div className="mx-auto grid max-w-6xl items-end gap-8 px-6 py-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan">Services</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink">
              Takeoff, models, and controls for the same project.
            </h1>
          </div>
          <p className="leading-relaxed text-muted">
            Estimation, BIM, and project management on one set of drawings.
          </p>
        </div>
      </header>

      <nav
        className="sticky top-[3.25rem] z-30 border-b border-line bg-bg/90 backdrop-blur sm:top-[6.35rem]"
        aria-label="On this page"
      >
        <div className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-6 py-3 text-sm">
          {SERVICES.map((service) => (
            <a key={service.slug} href={`#${service.slug}`} className="shrink-0 text-muted hover:text-ink">
              {service.title}
            </a>
          ))}
          <a href="#how-we-work" className="shrink-0 text-muted hover:text-ink">
            How we work
          </a>
        </div>
      </nav>

      {SERVICES.map((service) => (
        <article key={service.slug} id={service.slug} className="scroll-mt-36 border-b border-line">
          <div className="mx-auto max-w-6xl px-6 py-8">
            <div className="grid items-start gap-8 lg:grid-cols-3">
              <ServiceMark slug={service.slug} className="mx-auto lg:mx-0" />
              <div className="lg:col-span-2">
                <Reveal>
                  <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan">{service.title}</p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">{service.headline}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{service.story}</p>
                  <p className="mt-1 text-sm text-ink/85">{service.audience}</p>
                </Reveal>
                <ul className="mt-4 grid gap-x-8 gap-y-2 border-t border-line pt-4 text-sm text-ink sm:grid-cols-2">
                  {service.offerings.map((item) => (
                    <li key={item.name} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" />
                      {item.name}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  {SERVICE_LEAVES.filter((leaf) => leaf.parent === service.slug).map((leaf) => (
                    <Link key={leaf.slug} href={`/services/${leaf.slug}`} className="text-cyan">
                      {leaf.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </article>
      ))}

      <section id="how-we-work" className="scroll-mt-36 border-b border-line">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <h2 className="text-2xl font-semibold tracking-tight text-ink">How an engagement runs</h2>
          <p className="mt-2 text-sm text-muted">
            Same steps for a takeoff, a model, or controls. Files come by email, not upload.
          </p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {ENGAGEMENT_STEPS.map((step) => (
                <div key={step.title}>
                  <p className="font-medium text-ink">{step.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{step.detail}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm leading-relaxed text-muted">
              Email info@structguards.com or call +1 (314) 479-3530. Include drawings, a short scope, and the bid date if there is one.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex rounded-full bg-amber px-5 py-2.5 text-sm font-semibold text-on-amber"
            >
              Request a proposal
            </Link>
        </div>
      </section>
    </main>
  );
}
