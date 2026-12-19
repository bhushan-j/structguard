import EstimationHero from "@/components/EstimationHero";

export default function HomePage() {
  return (
    <main className="relative z-30 flex min-h-0 flex-1 flex-col">
      <section className="sg-hero relative flex min-h-0 flex-1 overflow-hidden">
        <div className="sg-shell sg-hero-inner relative z-20 flex-1">
          <div className="sg-hero-copy">
            <h1 className="sg-h1 sg-hero-title">
              Estimates, BIM, and project management before the first shovel.
            </h1>
            <p className="sg-lead sg-hero-lead">
              Quantity takeoffs, coordinated models, and project controls for contractors,
              subcontractors, and owners.
            </p>
          </div>
          <div className="sg-hero-stage">
            <EstimationHero />
          </div>
        </div>
      </section>
    </main>
  );
}
