import { Suspense } from "react";
import type { Metadata } from "next";
import { PilotSwitch } from "@/components/pilot-switch";

export const metadata: Metadata = {
  title: "Pilot",
  description: "Pilot setup and the 10-day delivery schedule.",
};

export default function PilotPage() {
  return (
    <article className="min-h-[calc(100dvh-72px)] bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-4 lg:px-9">
        <Suspense>
          <PilotSwitch />
        </Suspense>
      </div>
    </article>
  );
}
