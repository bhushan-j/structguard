import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { CONTACT, EMAIL_CHECKLIST, OFFICES } from "@/content/nav";

export const metadata: Metadata = {
  title: "Contact | Structguard",
  description: "Request a proposal from Structguard Construction Services LLP.",
};

export default function ContactPage() {
  return (
    <main>
      <PageHeader
        eyebrow="Contact"
        title="Request a proposal"
        lead="Email your drawings and a short scope to the inbox below. Plans are reviewed directly by our estimating and BIM team—do not upload files through this site."
      />

      <section className="py-10 lg:py-14">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 lg:grid-cols-2">
          <div className="sg-bento">
            <h2 className="sg-h2">Direct channels</h2>
            <dl className="mt-6 space-y-4">
              <div className="sg-bento-inset">
                <dt className="sg-eyebrow">Email</dt>
                <dd className="mt-1.5 text-lg font-medium">
                  <a className="sg-link" href={`mailto:${CONTACT.email}`}>
                    {CONTACT.email}
                  </a>
                </dd>
              </div>
              <div className="sg-bento-inset">
                <dt className="sg-eyebrow">Phone (US)</dt>
                <dd className="mt-1.5 text-lg font-medium tabular-nums">
                  <a
                    className="text-brand-text transition-colors hover:underline"
                    href={CONTACT.phoneHref}
                  >
                    {CONTACT.phone}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="sg-bento">
            <h2 className="sg-h2">What to include in your email</h2>
            <ul className="mt-6 space-y-3 text-sm leading-relaxed text-muted">
              {EMAIL_CHECKLIST.map((item) => (
                <li key={item} className="sg-bento-inset flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="sg-band-alt py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="sg-h2">Offices</h2>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {OFFICES.map((office) => (
              <section key={office.country} className="sg-bento">
                <h3 className="sg-eyebrow">{office.country}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink">{office.lines.join(", ")}</p>
                <a
                  href={office.map}
                  className="sg-link mt-2 inline-block text-sm font-medium"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in maps
                </a>
                <iframe
                  title={`Map of the ${office.country} office`}
                  src={office.embed}
                  className="mt-5 h-64 w-full rounded-xl border border-line"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </section>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
