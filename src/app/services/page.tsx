import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ServicesContent from "@/components/ServicesContent";

export const metadata: Metadata = {
  title: "Services | Structguard",
  description:
    "Estimation, coordinated BIM, and project controls from the same drawing set—takeoff through clash detection to schedule and cost.",
};

export default function ServicesPage() {
  return (
    <main>
      <PageHeader title="Takeoff, models, and controls for the same project." compact />
      <ServicesContent />
    </main>
  );
}
