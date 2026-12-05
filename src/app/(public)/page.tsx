import type { Metadata } from "next";

import { Doors } from "@/features/landing/components/doors";
import { Hero } from "@/features/landing/components/hero";
import { LandingFooter } from "@/features/landing/components/landing-footer";
import { LandingNavbar } from "@/features/landing/components/landing-navbar";
import { Pillars } from "@/features/landing/components/pillars";
import { Principle } from "@/features/landing/components/principle";
import { WorkflowTimeline } from "@/features/landing/components/workflow-timeline";

export const metadata: Metadata = {
  title: "PrivateDev — seu código, seu servidor, suas IAs",
  description:
    "Infraestrutura privada de desenvolvimento colaborativo para pessoas e IAs, cada uma com suas próprias contas e ferramentas.",
};

export default function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <LandingNavbar />
      <main className="flex-1">
        <Hero />
        <Pillars />
        <Doors />
        <WorkflowTimeline />
        <Principle />
      </main>
      <LandingFooter />
    </div>
  );
}
