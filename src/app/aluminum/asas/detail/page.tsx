import type { Metadata } from "next";
import Link from "next/link";
import { AsasDetailFrame } from "@/components/asas-detail-frame";

export const metadata: Metadata = {
  title: "ASAŞ detail",
  description: "Detailed simulated twin of ASAŞ Sakarya: Akyazı billet, presses, anodize, and fabrication, and Karapürçek casters, cold mill, foil, and paint.",
};

export default function AsasDetailPage() {
  return (
    <div className="flex min-h-[calc(100svh-72px)] flex-col bg-background">
      <div className="sticky top-[72px] z-30 flex flex-wrap items-center justify-between gap-2 border-b border-line bg-background px-4 py-2 lg:px-9">
        <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">Aluminum · ASAŞ Sakarya · detail</p>
        <Link href="/verticals/aluminum?view=twin" className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase hover:text-foreground">
          Back to the aluminum twin
        </Link>
      </div>
      <AsasDetailFrame />
    </div>
  );
}
