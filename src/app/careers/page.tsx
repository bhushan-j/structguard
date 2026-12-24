import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import CareersBackground from "@/components/backgrounds/CareersBackground";
import ServiceMark from "@/components/ServiceMark";
import { CONTACT } from "@/content/nav";

export const metadata: Metadata = {
  title: "Careers | Structguard",
  description: "Work at Structguard Construction Services LLP. Company, roles, and how to apply.",
};

const ROLES = [
  {
    title: "Estimator",
    slug: "estimation",
    copy: "Quantity takeoffs, trade estimates, conceptual budgets, and bid leveling from PDF, CAD, and specs.",
  },
  {
    title: "BIM modeler",
    slug: "bim",
    copy: "Architectural, structural, and MEPF models, clash detection, shop drawings, and Revit families.",
  },
  {
    title: "Project controls",
    slug: "project-management",
    copy: "Baseline schedules, document control, cost and change logs, and procurement tracking.",
  },
];

export default function CareersPage() {
  return (
    <main className="relative isolate">
      <CareersBackground />
      <PageHeader
        title="Careers built on the drawings, from takeoff to delivery."
        actions={
          <>
            <a href={`mailto:${CONTACT.email}?subject=Careers`} className="sg-btn-primary">
              Send a CV
            </a>
            <Link href="/about" className="sg-btn-secondary">
              About the firm
            </Link>
          </>
        }
        compact
      />

      <section id="company" className="scroll-mt-28 sg-section">
        <div className="sg-shell">
          <div className="sg-panel">
            <h2 className="sg-h2">The company</h2>
            <p className="sg-prose mt-[var(--phi-space-3)] max-w-3xl">
              Structguard Construction Services LLP is a pre-construction consulting practice
              focused on quantity takeoffs, coordinated BIM, and project management for
              infrastructure and building work. With offices in Pune and Blue Bell, PA, our team
              supports US bid calendars and ongoing construction delivery.
            </p>
          </div>
        </div>
      </section>

      <section id="open-positions" className="scroll-mt-28 sg-section">
        <div className="sg-shell">
          <h2 className="sg-h2">Roles we hire for</h2>
          <p className="sg-prose mt-[var(--phi-space-3)] max-w-3xl">
            We review general applications year-round. If you work in estimation, BIM, or project
            controls, send your CV and a short note about your trade or discipline focus.
          </p>
          <ul className="mt-[var(--phi-space-5)] flex flex-col gap-[var(--phi-space-4)]">
            {ROLES.map((role) => (
              <li key={role.title} className="sg-panel">
                <div className="sg-split sg-split-start items-center">
                  <div className="flex items-center justify-center py-[var(--phi-space-2)]">
                    <ServiceMark slug={role.slug} className="mx-auto !h-32 !max-w-[14rem]" />
                  </div>
                  <div>
                    <h3 className="sg-h3">{role.title}</h3>
                    <p className="sg-body mt-2">{role.copy}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
