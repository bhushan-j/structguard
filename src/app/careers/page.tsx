import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Careers | Structguard",
  description: "Work at Structguard Construction Services LLP. Company, roles, and how to apply.",
};

const ROLES = [
  {
    title: "Estimator",
    copy: "Quantity takeoffs, trade estimates, and bid leveling from PDF, CAD, and specs.",
  },
  {
    title: "BIM modeler",
    copy: "Architectural, structural, and MEPF models, clash detection, and shop drawings.",
  },
  {
    title: "Project controls",
    copy: "Schedules, document control, cost and change logs, and procurement tracking.",
  },
];

export default function CareersPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan">Careers</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-ink">
        Work on estimates, models, and controls before the shovel.
      </h1>

      <section id="company" className="mt-12 scroll-mt-28">
        <h2 className="text-2xl font-semibold text-ink">The company</h2>
        <p className="mt-3 text-muted">
          Structguard Construction Services LLP is a consulting practice. The work is pre-construction:
          takeoffs, coordinated BIM, and project controls for infrastructure and building jobs. We
          start from the files a contractor already has. There is no public office address in the
          brief, and we do not list founders we have not named.
        </p>
        <p className="mt-3 text-muted">
          The team sits behind US bid calendars. Email is info@structguards.com.
        </p>
      </section>

      <section id="open-positions" className="mt-12 scroll-mt-28">
        <h2 className="text-2xl font-semibold text-ink">Open positions</h2>
        <p className="mt-3 text-muted">
          No named openings are posted. If you estimate, model, or run project controls, send a CV
          and a short note. We will reply if there is a seat.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {ROLES.map((role) => (
            <li key={role.title} className="rounded-xl border border-line bg-card p-4">
              <h3 className="font-semibold text-ink">{role.title}</h3>
              <p className="mt-1 text-sm text-muted">{role.copy}</p>
              <p className="mt-2 text-xs uppercase tracking-wide text-cyan">Interest, not a live posting</p>
            </li>
          ))}
        </ul>
        <a
          href="mailto:info@structguards.com?subject=Careers"
          className="mt-8 inline-block rounded-full bg-amber px-5 py-2.5 text-sm font-semibold text-on-amber"
        >
          Send a CV
        </a>
        <Link href="/about" className="mt-8 ml-3 inline-block text-sm text-cyan">
          About the firm
        </Link>
      </section>
    </main>
  );
}
