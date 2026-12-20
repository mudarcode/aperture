import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Nav } from "@/components/nav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Aperture", template: "%s · Aperture" },
  description: "Distributed tracing for diagnosing latency and failures across services.",
};

// Applies a saved theme before first paint so there is no flash of the wrong one.
const themeScript = `try{var t=localStorage.getItem("aperture-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen font-sans text-sm antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-md focus:bg-surface focus:p-2 focus:shadow-pop"
        >
          Skip to content
        </a>
        <Suspense fallback={<div className="h-14 border-b border-border bg-surface" />}>
          <Nav />
        </Suspense>
        <main id="main" className="mx-auto max-w-[1440px] px-4 pt-8 pb-16 sm:px-6 lg:px-8">
          {children}
        </main>
      </body>
    </html>
  );
}
