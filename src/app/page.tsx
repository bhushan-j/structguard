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
            <p className="sg-brand-mark">StructGuard</p>
            <h1 className="sg-h1 sg-hero-title">
              Estimates, BIM, and project management before the first shovel.
            </h1>
            <p className="sg-lead sg-hero-lead">
              Quantity takeoffs, coordinated models, and project controls for contractors,
              subcontractors, and owners.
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
        <div className="sg-shell">
          <h2 className="sg-h2">Services</h2>
          <div className="sg-link-grid" style={{ marginTop: "var(--phi-space-4)" }}>
            {SERVICES.map((service) => (
              <Link
                key={service.slug}
                href={`/services#${service.slug}`}
                className="sg-panel-link group"
              >
                <h3 className="sg-h3 transition-colors group-hover:text-brand-text">{service.title}</h3>
                <p className="sg-body sg-card-body">{service.headline}</p>
                <span className="sg-card-cta text-sm font-medium text-brand-text">Explore service</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
