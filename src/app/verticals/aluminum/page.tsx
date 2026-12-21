import { Suspense } from "react";
import type { Metadata } from "next";
import { IndustrySwitch } from "@/components/industry-switch";

export const metadata: Metadata = {
  title: "Aluminum",
  description:
    "How integrated mine-to-metal aluminum producers run their systems: one ERP, plant MES, process historians, and control systems, with diagrams.",
};

export default function AluminumPage() {
  return (
    <article className="min-h-[calc(100dvh-72px)] bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-4 lg:px-9">
        <Suspense>
          <IndustrySwitch />
        </Suspense>
      </div>
    </article>
  );
}
