import { Suspense } from "react";
import type { Metadata } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { OfflineRegister } from "@/components/offline-register";
import { fontSizeBoot } from "@/lib/font-size";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AIR",
    template: "AIR | %s",
  },
  description: "Cost Effective. Private. Fully Owned.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${archivo.variable} h-full antialiased max-lg:overscroll-y-none`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <script dangerouslySetInnerHTML={{ __html: fontSizeBoot }} />
        <Suspense>
          <Header />
        </Suspense>
        <div aria-hidden className="h-[72px] shrink-0" />
        <main className="min-h-[calc(100svh-72px)] min-w-0">{children}</main>
        <Footer />
        <OfflineRegister />
      </body>
    </html>
  );
}
