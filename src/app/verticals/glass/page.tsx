import { Suspense } from "react";
import type { Metadata } from "next";
import { GlassSwitch } from "@/components/glass-switch";

export const metadata: Metadata = {
  title: "Glass",
  description:
    "How float, container, and specialty glass producers run their systems: ERP, plant MES, furnace DCS, vision inspection, AI agents, simulation, and the public record of production simulation.",
};

export default function GlassPage() {
  return (
    <article className="min-h-[calc(100dvh-72px)] bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-4 lg:px-9">
        <Suspense>
          <GlassSwitch />
        </Suspense>
      </div>
    </article>
  );
}
