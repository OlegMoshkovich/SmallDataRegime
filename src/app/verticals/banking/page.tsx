import { Suspense } from "react";
import type { Metadata } from "next";
import { BankingSwitch } from "@/components/banking-switch";

export const metadata: Metadata = {
  title: "Banking",
  description:
    "How retail and commercial banks run their systems: core banking, cards and payments, risk, and the general ledger, with diagrams.",
};

export default function BankingPage() {
  return (
    <article className="min-h-[calc(100dvh-72px)] bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-4 lg:px-9">
        <Suspense>
          <BankingSwitch />
        </Suspense>
      </div>
    </article>
  );
}
