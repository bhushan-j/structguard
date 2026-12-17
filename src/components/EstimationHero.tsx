"use client";

import dynamic from "next/dynamic";

const EstimationCanvas = dynamic(() => import("@/components/EstimationCanvas"), {
  ssr: false,
  loading: () => null,
});

export default function EstimationHero() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="sg-hero-visual absolute inset-0">
        <EstimationCanvas />
      </div>
      <div className="sg-hero-scrim absolute inset-0" />
    </div>
  );
}
