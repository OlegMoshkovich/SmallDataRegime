import { Suspense } from "react";
import type { Metadata } from "next";
import { PilotSwitch } from "@/components/pilot-switch";

export const metadata: Metadata = {
  title: "Implementation",
  description: "Implementation setup, repositories, schedule, deploy pack, and delivery.",
};

function PilotFallback() {
  return (
    <div className="min-w-0">
      <div className="mb-4 flex h-[31px] justify-end">
        <div className="w-72 border border-line bg-sunken" aria-hidden />
      </div>
      <div className="min-h-64 border border-line bg-sunken" aria-hidden />
    </div>
  );
}

export default function PilotPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  return (
    <article className="min-h-[calc(100dvh-72px)] bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-4 lg:px-9">
        <Suspense fallback={<PilotFallback />}>
          <PilotSwitch searchParams={searchParams} />
        </Suspense>
      </div>
    </article>
  );
}
