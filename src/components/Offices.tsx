"use client";

import dynamic from "next/dynamic";
import { OFFICES } from "@/content/nav";

const OfficeGlobe = dynamic(() => import("@/components/OfficeGlobe"), { ssr: false });

export default function Offices() {
  return (
    <section id="offices" className="scroll-mt-28 sg-section">
      <div className="sg-shell">
        <h2 className="sg-h2">Offices</h2>
        <div className="mt-[var(--phi-space-4)] sg-split items-center">
          <OfficeGlobe />
          <div className="grid gap-[var(--phi-space-4)]">
            {OFFICES.map((office) => (
              <article key={office.id} className="sg-panel">
                <h3 className="sg-h3">{office.country}</h3>
                <address className="sg-body mt-[var(--phi-space-2)] not-italic">
                  {office.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
