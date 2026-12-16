import Link from "next/link";
import EstimationHero from "@/components/EstimationHero";
import { SERVICES } from "@/content/nav";

export default function HomePage() {
  return (
    <main>
      <section className="relative min-h-[640px] overflow-hidden lg:min-h-[720px]">
        <EstimationHero />
        <div className="relative z-10 mx-auto flex min-h-[640px] max-w-6xl items-center px-6 py-16 lg:min-h-[720px]">
          <div className="max-w-xl">
            <p className="sg-eyebrow">Infrastructure and building pre-construction</p>
            <h1 className="sg-h1 mt-4">
              Estimates, BIM, and project management before the first shovel.
            </h1>
            <p className="sg-lead mt-5 max-w-xl">
              Structguard Construction Services LLP supports general contractors, subcontractors,
              and owners with quantity takeoffs, coordinated models, and project controls.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="sg-btn-primary">
                Request a proposal
              </Link>
              <Link href="/services" className="sg-btn-secondary">
                See services
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="sg-band-alt py-12 lg:py-16">
        <div className="mx-auto grid max-w-6xl gap-5 px-6 sm:grid-cols-3">
          {SERVICES.map((service) => (
            <Link
              key={service.slug}
              href={`/services#${service.slug}`}
              className="sg-bento-interactive group flex flex-col justify-between"
            >
              <div>
                <h2 className="sg-h2 transition-colors group-hover:text-brand-text">{service.title}</h2>
                <p className="sg-body mt-3">{service.headline}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-brand-text">
                Explore service
                <span aria-hidden className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
