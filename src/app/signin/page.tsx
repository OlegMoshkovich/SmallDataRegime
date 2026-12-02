import type { Metadata } from "next";
import { SignInForm } from "@/components/sign-in-form";

export const metadata: Metadata = {
  title: {
    absolute: "The AIR lab",
  },
  description: "Sample efficient. Model Agnostic. Fully private",
};

export default function SignInPage() {
  return (
    <article className="flex h-[calc(100dvh-72px)] items-center">
      <div className="mx-auto w-full max-w-[1440px] px-4 lg:px-9">
        <SignInForm />
      </div>
    </article>
  );
}
