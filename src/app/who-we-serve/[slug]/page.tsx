import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AUDIENCES, SERVICE_LEAVES } from "@/content/nav";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return AUDIENCES.map((audience) => ({ slug: audience.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const audience = AUDIENCES.find((item) => item.slug === slug);
  if (!audience) return {};
  return {
    title: `${audience.title} | Structguard`,
    description: audience.body[0],
  };
}

export default async function AudiencePage({ params }: Props) {
  const { slug } = await params;
  const audience = AUDIENCES.find((item) => item.slug === slug);
  if (!audience) notFound();

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan">Who we serve</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">{audience.title}</h1>
      {audience.body.map((paragraph, index) => (
        <p key={paragraph} className={index === 0 ? "mt-5 text-lg text-muted" : "mt-4 text-muted"}>
          {paragraph}
        </p>
      ))}
      <ul className="mt-8 space-y-2 text-sm">
        {audience.links.map((leafSlug) => {
          const leaf = SERVICE_LEAVES.find((item) => item.slug === leafSlug);
          if (!leaf) throw new Error(`Missing leaf ${leafSlug}`);
          return (
            <li key={leaf.slug}>
              <Link href={`/services/${leaf.slug}`} className="font-medium text-cyan">
                {leaf.title}
              </Link>
            </li>
          );
        })}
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
