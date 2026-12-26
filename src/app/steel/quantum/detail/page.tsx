import type { Metadata } from "next";
import Link from "next/link";
import { QuantumDetailFrame } from "@/components/quantum-detail-frame";

export const metadata: Metadata = {
  title: "Quantum detail",
  description: "Detailed simulated twin of the İskenderun Quantum meltshop: scrap yard, furnaces, ladles, caster, slab yard, and flat mill.",
};

export default function QuantumDetailPage() {
  return (
    <div className="flex min-h-[calc(100svh-72px)] flex-col bg-background">
      <div className="sticky top-[72px] z-30 flex flex-wrap items-center justify-between gap-2 border-b border-line bg-background px-4 py-2 lg:px-9">
        <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Steel · İskenderun Quantum · detail</p>
        <Link href="/verticals/steel?view=twin" className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground">
          Back to the steel twin
        </Link>
      </div>
      <QuantumDetailFrame />
    </div>
  );
}
