import Link from "next/link";
import EstimationHero from "@/components/EstimationHero";
import HeroTitle from "@/components/HeroTitle";
import ServicesContent from "@/components/ServicesContent";

export default function HomePage() {
  return (
    <main className="relative flex min-h-0 flex-1 flex-col">
      <section className="sg-hero relative flex min-h-[calc(100dvh-var(--sg-chrome-top))] overflow-hidden">
        <div className="sg-hero-backdrop">
          <div className="sg-shell sg-hero-backdrop-inner">
            <HeroTitle />
          </div>
        </div>
        <div className="sg-hero-stage">
          <EstimationHero />
        </div>
        <div className="sg-shell sg-hero-inner relative flex-1">
          <div className="sg-hero-copy">
            <span className="sg-hero-rule" aria-hidden="true" />
            <p className="sg-hero-lead">
              Quantity takeoffs, coordinated models, and project controls
              <span className="sg-hero-lead-editorial">
                for contractors, subcontractors, and owners.
              </span>
            </p>
            <div className="sg-hero-actions sg-hero-actions-mobile">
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

      <ServicesContent showHeading />
    </main>
  );
}
