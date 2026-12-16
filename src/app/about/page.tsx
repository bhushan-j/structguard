import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About | Structguard",
  description: "Structguard Construction Services LLP: estimation, BIM, and project management.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-2">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan">About</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">
          Pre-construction support for infrastructure and buildings.
        </h1>
        <Link href="/contact" className="mt-8 inline-block rounded-full bg-amber px-5 py-2.5 text-sm font-semibold text-on-amber">
          Request a proposal
        </Link>
      </div>
      <div className="space-y-4 text-muted lg:pt-10">
        <p className="text-lg">
          Structguard Construction Services LLP is a consulting practice. We produce estimates,
          coordinated BIM models, and project controls so contractors and owners can bid and build
          with numbers they can defend.
        </p>
        <p>
          Work starts from the files you already have: PDF plans, CAD, specs, or a point cloud. We
          do not invent project photos or client names. Reach the team at info@structguards.com or
          +1 (314) 479-3530.
        </p>
      </div>
    </main>
  );
}
