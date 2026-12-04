import type { Metadata } from "next";
import { KnowledgeSwitch } from "@/components/knowledge-switch";

export const metadata: Metadata = {
  title: "Market composition",
  description:
    "A map of human knowledge, from domain to specialty, and the mix of knowing each domain asks for.",
};

export default function KnowledgePage() {
  return (
    <article className="min-h-[calc(100dvh-72px)] bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-4 lg:px-9">
        <KnowledgeSwitch />
      </div>
    </article>
  );
}
