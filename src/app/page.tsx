import Link from "next/link";
import EstimationHero from "@/components/EstimationHero";
import { SERVICES } from "@/content/nav";

export default function HomePage() {
  return (
    <main>
      <section className="sg-hero relative overflow-hidden">
        <EstimationHero />
        <div className="sg-shell sg-hero-inner relative z-10 flex items-center">
          <div className="sg-hero-copy">
            <p className="sg-eyebrow">Infrastructure and building pre-construction</p>
            <h1 className="sg-h1 sg-hero-title">
              Estimates, BIM, and project management before the first shovel.
            </h1>
            <p className="sg-lead sg-hero-lead">
              Structguard Construction Services LLP supports general contractors, subcontractors,
              and owners with quantity takeoffs, coordinated models, and project controls.
            </p>
            <div className="sg-hero-actions flex flex-wrap">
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

      <section className="sg-band-alt sg-section">
        <div className="sg-shell sg-card-grid">
          {SERVICES.map((service) => (
            <Link
              key={service.slug}
              href={`/services#${service.slug}`}
              className="sg-bento-interactive group flex flex-col justify-between"
            >
              <div>
                <h2 className="sg-h2 transition-colors group-hover:text-brand-text">{service.title}</h2>
                <p className="sg-body sg-card-body">{service.headline}</p>
              </div>
              <span className="sg-card-cta inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-brand-text">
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
