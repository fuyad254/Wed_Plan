"use client";

// `global-error` replaces the root layout, so it has to bring its own styles
// and document tags. The rest of the app's fonts are defined on the root
// layout, which is not rendered here, hence the system-font fallback below.
import "./globals.css";

import Link from "next/link";
import { Heart } from "lucide-react";

import AppErrorFallback from "@/components/shared/app-error-fallback";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      className="h-full antialiased"
      style={{
        fontFamily:
          "var(--font-geist-sans, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif)",
      }}
    >
      <body className="min-h-full bg-[#F8F7F0] text-[#344B3D]">
        <title>Something went wrong | WedPlan</title>
        <meta name="robots" content="noindex" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        <div className="flex min-h-screen flex-col">
          <header className="border-b border-[#E5E2D5] bg-[#F8F7F0]/85 backdrop-blur">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#526B5A]"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-[#344B3D] text-[#E8D5A7]">
                  <Heart className="size-4" fill="currentColor" />
                </span>
                <span className="text-lg font-bold tracking-wide text-[#344B3D]">
                  Wed<span className="text-[#B89A62]">Plan</span>
                </span>
              </Link>

              <span className="inline-flex items-center gap-2 rounded-full border border-[#D8B4A8]/50 bg-white/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[1.8px] text-[#7A5A52]">
                <span className="size-1.5 rounded-full bg-[#C97B6A]" />
                Error recovery
              </span>
            </div>
          </header>

          <AppErrorFallback error={error} retry={retry} />

          <footer className="border-t border-[#E5E2D5] px-4 py-5 text-center text-xs text-[#8A8D82]">
            &copy; 2026 WedPlan. Made with{" "}
            <Heart
              className="mx-1 inline size-3 text-[#B89A62]"
              fill="currentColor"
            />{" "}
            for your special day.
          </footer>
        </div>
      </body>
    </html>
  );
}
