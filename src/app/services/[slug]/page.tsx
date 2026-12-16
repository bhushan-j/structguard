import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServiceLeaf from "@/components/ServiceLeaf";
import { resolveServiceLeaf, SERVICE_LEAVES } from "@/content/nav";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SERVICE_LEAVES.map((leaf) => ({ slug: leaf.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const resolved = resolveServiceLeaf(slug);
  if (!resolved) return {};
  return {
    title: `${resolved.leaf.title} | Structguard`,
    description: resolved.parent.headline,
  };
}

export default async function ServiceLeafPage({ params }: Props) {
  const { slug } = await params;
  const resolved = resolveServiceLeaf(slug);
  if (!resolved) notFound();

  return (
    <main>
      <ServiceLeaf data={resolved} />
    </main>
  );
}
