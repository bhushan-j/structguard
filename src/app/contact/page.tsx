import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact | Structguard",
  description: "Request a proposal from Structguard Construction Services LLP.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan">Contact</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">Request a proposal</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        Email drawings and a short scope. Do not upload plans here. We reply from the inbox below.
      </p>
      <dl className="mt-8 grid gap-4 text-sm sm:grid-cols-2 lg:max-w-3xl">
        <div className="rounded-xl border border-line bg-card p-4">
          <dt className="text-muted">Email</dt>
          <dd className="mt-1">
            <a className="text-cyan" href="mailto:info@structguards.com">
              info@structguards.com
            </a>
          </dd>
        </div>
        <div className="rounded-xl border border-line bg-card p-4">
          <dt className="text-muted">Phone</dt>
          <dd className="mt-1">
            <a className="text-amber" href="tel:+13144793530">
              +1 (314) 479-3530
            </a>
          </dd>
        </div>
      </dl>
      <p className="mt-8 max-w-xl text-sm leading-relaxed text-muted">
        The files for each service are listed on the{" "}
        <Link href="/services" className="text-cyan">
          services
        </Link>{" "}
        page. Do not upload plans on this site.
      </p>
    </main>
  );
}
