import Link from "next/link";
import EstimationHero from "@/components/EstimationHero";

export default function HomePage() {
  return (
    <main className="relative z-30 flex min-h-0 flex-1 flex-col">
      <section className="sg-hero relative flex min-h-0 flex-1 overflow-visible">
        <EstimationHero />
        <div className="sg-shell sg-hero-inner relative z-20 flex flex-1 items-center">
          <div className="sg-hero-copy">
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
    </main>
  );
}
