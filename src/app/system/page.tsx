import { Suspense } from "react";
import type { Metadata } from "next";
import { SystemSwitch } from "@/components/system-switch";

export const metadata: Metadata = {
  title: "System",
  description:
    "One front door and one model layer, shared by knowledge, data, and code. Every call passes the gateway, and a model is reached only through the proxy.",
};

export default function SystemPage() {
  return (
    <article className="min-h-[calc(100dvh-72px)] bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-4 lg:px-9">
        <Suspense>
          <SystemSwitch />
        </Suspense>
      </div>
    </article>
  );
}
