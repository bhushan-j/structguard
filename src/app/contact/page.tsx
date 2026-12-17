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
        title="Request a proposal"
        lead="Email your drawings and a short scope to the inbox below. Plans are reviewed directly by our estimating and BIM team—do not upload files through this site."
      />

      <section className="sg-section">
        <div className="sg-shell grid gap-[var(--phi-space-5)] lg:grid-cols-2">
          <div className="sg-panel">
            <h2 className="sg-h2">Direct channels</h2>
            <dl className="mt-[var(--phi-space-4)] space-y-[var(--phi-space-3)]">
              <div>
                <dt className="sg-label">Email</dt>
                <dd className="mt-1.5 text-lg font-medium">
                  <a className="sg-link" href={`mailto:${CONTACT.email}`}>
                    {CONTACT.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="sg-label">Phone (US)</dt>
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

          <div className="sg-panel">
            <h2 className="sg-h2">What to include in your email</h2>
            <ul className="sg-list mt-[var(--phi-space-4)] text-sm leading-relaxed text-muted">
              {EMAIL_CHECKLIST.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="sg-band-alt sg-section">
        <div className="sg-shell">
          <h2 className="sg-h2">Offices</h2>
          <div className="mt-[var(--phi-space-4)] grid gap-[var(--phi-space-5)] lg:grid-cols-2">
            {OFFICES.map((office) => (
              <section key={office.country} className="sg-panel">
                <h3 className="sg-h3">{office.country}</h3>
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
                  className="mt-5 h-64 w-full border border-line"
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
