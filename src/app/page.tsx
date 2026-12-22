import EstimationHero from "@/components/EstimationHero";
import HeroTitle from "@/components/HeroTitle";

export default function HomePage() {
  return (
    <main className="relative z-30 flex min-h-0 flex-1 flex-col">
      <section className="sg-hero relative flex min-h-0 flex-1 overflow-hidden">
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
            <p className="sg-lead sg-hero-lead">
              Quantity takeoffs, coordinated models, and project controls for contractors,
              subcontractors, and owners.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
