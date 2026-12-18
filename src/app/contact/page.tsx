import type { Metadata } from "next";
import Offices from "@/components/Offices";
import PageHeader from "@/components/PageHeader";
import { CONTACT, EMAIL_CHECKLIST } from "@/content/nav";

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
        compact
      />

      <section className="sg-section">
        <div className="sg-shell sg-split sg-split-start">
          <div className="sg-panel">
            <h2 className="sg-h2">Direct channels</h2>
            <dl className="mt-[var(--phi-space-4)] space-y-[var(--phi-space-3)]">
              <div>
                <dt className="sg-label">Email</dt>
                <dd className="mt-[var(--phi-space-1)] text-[length:var(--phi-text-md)] font-medium">
                  <a className="sg-link" href={`mailto:${CONTACT.email}`}>
                    {CONTACT.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="sg-label">Phone (US)</dt>
                <dd className="mt-[var(--phi-space-1)] text-[length:var(--phi-text-md)] font-medium tabular-nums">
                  <a
                    className="sg-link"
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
            <ul className="sg-list mt-[var(--phi-space-4)] sg-body">
              {EMAIL_CHECKLIST.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Offices />
    </main>
  );
}
