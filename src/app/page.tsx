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
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan">
              Infrastructure and building preconstruction
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
              Estimates, BIM, and project controls before the first shovel.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Structguard Construction Services LLP supports general contractors, subcontractors,
              and owners with quantity takeoffs, coordinated models, and project controls.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="rounded-full bg-amber px-5 py-2.5 text-sm font-semibold text-on-amber"
              >
                Request a proposal
              </Link>
              <Link
                href="/services"
                className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-ink"
              >
                See services
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto grid max-w-6xl sm:grid-cols-3">
          {SERVICES.map((service) => (
            <Link
              key={service.slug}
              href={`/services#${service.slug}`}
              className="block border-b border-line px-6 py-10 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0"
            >
              <h2 className="text-2xl font-semibold tracking-tight text-ink">{service.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{service.headline}</p>
            </Link>
          ))}
        </div>
      </section>

    </main>
  );
}
