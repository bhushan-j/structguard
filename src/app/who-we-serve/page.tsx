import type { Metadata } from "next";
import Link from "next/link";
import { AUDIENCES, SERVICE_LEAVES } from "@/content/nav";

export const metadata: Metadata = {
  title: "Who we serve | Structguard",
  description: AUDIENCES[0].body[0],
};

export default function WhoWeServePage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan">Who we serve</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">Who we serve</h1>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        {AUDIENCES.map((audience) => (
          <li key={audience.slug}>
            <Link href={`/who-we-serve/${audience.slug}`} className="block py-5">
              <span className="font-semibold text-ink">{audience.title}</span>
              <span className="mt-1 block text-sm leading-relaxed text-muted">
                {audience.links
                  .map((slug) => SERVICE_LEAVES.find((leaf) => leaf.slug === slug)?.title)
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/contact"
        className="mt-8 inline-block rounded-full bg-amber px-5 py-2.5 text-sm font-semibold text-on-amber"
      >
        Request a proposal
      </Link>
    </main>
  );
}
