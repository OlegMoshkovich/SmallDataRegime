import { Suspense } from "react";
import type { Metadata } from "next";
import { SteelSwitch } from "@/components/steel-switch";

export const metadata: Metadata = {
  title: "Steel",
  description:
    "How integrated BF-BOF and EAF steelmakers run their systems: ERP, metals MES, Level 2 process models, historians, AI agents, and the public record of production simulation.",
};

export default function SteelPage() {
  return (
    <article className="min-h-[calc(100dvh-72px)] bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-4 lg:px-9">
        <Suspense>
          <SteelSwitch />
        </Suspense>
      </div>
    </article>
  );
}
