"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  ArrowRight,
  ChevronDown,
  HeartCrack,
  Home,
  LifeBuoy,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";

type AppErrorFallbackProps = {
  /** The value thrown by the boundary. May not be an `Error` in Client Components. */
  error: unknown;
  /** Re-fetches and re-renders the segment. Exposed by Next.js in `error.js`. */
  retry: () => void;
};

const getErrorDetails = (error: unknown) => {
  if (error instanceof Error) {
    const digest =
      "digest" in error && typeof error.digest === "string"
        ? error.digest
        : null;

    return {
      message: error.message?.trim() || null,
      digest,
    };
  }

  if (typeof error === "string" && error.trim().length > 0) {
    return { message: error.trim(), digest: null };
  }

  return { message: null, digest: null };
};

/**
 * Shared recovery screen for `app/error.tsx` (segment errors, still wrapped by
 * the site header and footer) and `app/global-error.tsx` (root-layout errors,
 * which replaces the whole document).
 */
export default function AppErrorFallback({
  error,
  retry,
}: AppErrorFallbackProps) {
  const { message, digest } = getErrorDetails(error);
  const hasDetails = Boolean(message || digest);

  useEffect(() => {
    // Hook your error-reporting service in here (Sentry, Axiom, etc.).
    console.error("WedPlan runtime error:", error);
  }, [error]);

  return (
    <main className="relative isolate flex flex-1 items-center justify-center overflow-hidden bg-[#F8F7F0] px-4 py-14 sm:px-6 lg:py-20">
      {/* Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 size-96 rounded-full bg-[#E8D5A7]/35 blur-3xl" />
        <div className="absolute -right-24 top-20 size-96 rounded-full bg-[#F0D8D2]/50 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 size-80 rounded-full bg-[#DCE6D8]/60 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,#D9D8C8_1px,transparent_0)] opacity-40 [background-size:28px_28px]" />
      </div>

      <div className="relative w-full max-w-2xl animate-wed-fade-up motion-reduce:animate-none">
        <div
          role="alert"
          className="overflow-hidden rounded-[2rem] border border-[#E5E2D5] bg-white/85 shadow-xl shadow-[#344B3D]/10 backdrop-blur"
        >
          {/* Header */}
          <div className="relative overflow-hidden border-b border-[#ECEAE1] bg-[#F3F1E8] px-6 py-10 text-center sm:px-10">
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-0 h-40 w-72 -translate-x-1/2 rounded-full bg-[#F0D8D2]/60 blur-3xl"
            />

            <div className="relative mx-auto flex size-20 items-center justify-center rounded-3xl border border-[#D8B4A8]/50 bg-white shadow-sm">
              <span className="absolute inset-0 animate-wed-pulse-ring rounded-3xl bg-[#C97B6A]/20 motion-reduce:animate-none" />
              <HeartCrack className="relative size-9 text-[#C97B6A]" />
            </div>

            <span className="relative mt-6 inline-flex items-center gap-2 rounded-full border border-[#D8B4A8]/50 bg-white/80 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[2px] text-[#7A5A52]">
              <span className="size-1.5 rounded-full bg-[#C97B6A]" />
              Unexpected error
            </span>

            <h1 className="relative mt-4 text-3xl font-bold tracking-tight text-[#344B3D] sm:text-4xl">
              Something went
              <span className="ml-2 font-serif font-medium italic text-[#B89A62]">
                a little off track.
              </span>
            </h1>
          </div>

          {/* Body */}
          <div className="px-6 py-8 sm:px-10">
            <p className="mx-auto max-w-lg text-center text-sm leading-7 text-[#777A6D]">
              An unexpected hiccup interrupted this page. Your bookings and
              account details are safe &mdash; try again, or head back to
              somewhere familiar.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => retry()}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#344B3D] px-6 text-sm font-semibold text-white shadow-sm shadow-[#344B3D]/20 transition-colors hover:bg-[#526B5A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#526B5A] sm:w-auto"
              >
                <RefreshCw className="size-4" />
                Try again
              </button>

              <Link
                href="/"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#E5E2D5] bg-white px-6 text-sm font-semibold text-[#344B3D] transition-colors hover:border-[#B89A62]/40 hover:bg-[#F3F1E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#526B5A] sm:w-auto"
              >
                <Home className="size-4 text-[#B89A62]" />
                Back to homepage
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D5] bg-[#F8F7F0] px-3.5 py-2 text-xs font-medium text-[#526B5A] transition-colors hover:border-[#B89A62]/40 hover:text-[#344B3D]"
              >
                <Sparkles className="size-3.5 text-[#B89A62]" />
                Browse services
                <ArrowRight className="size-3.5" />
              </Link>

              <a
                href="mailto:support@wedplan.com"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D5] bg-[#F8F7F0] px-3.5 py-2 text-xs font-medium text-[#526B5A] transition-colors hover:border-[#B89A62]/40 hover:text-[#344B3D]"
              >
                <LifeBuoy className="size-3.5 text-[#B89A62]" />
                Contact support
              </a>
            </div>

            {hasDetails ? (
              <details className="group mx-auto mt-7 max-w-lg rounded-2xl border border-[#E5E2D5] bg-[#F8F7F0] px-4 py-3 text-left">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold text-[#526B5A] [&::-webkit-details-marker]:hidden">
                  <span className="inline-flex items-center gap-2">
                    <Terminal className="size-3.5 text-[#B89A62]" />
                    Technical details
                  </span>
                  <ChevronDown className="size-3.5 text-[#8A8D82] transition-transform duration-200 group-open:rotate-180" />
                </summary>

                <div className="mt-3 space-y-2 border-t border-[#E5E2D5] pt-3">
                  {message ? (
                    <p className="break-words font-mono text-[11px] leading-5 text-[#777A6D]">
                      {message}
                    </p>
                  ) : null}
                  {digest ? (
                    <p className="text-[11px] text-[#8A8D82]">
                      Reference:{" "}
                      <span className="break-all font-mono font-semibold text-[#526B5A]">
                        {digest}
                      </span>
                    </p>
                  ) : null}
                </div>
              </details>
            ) : null}

            <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#8A8D82]">
              <ShieldCheck className="size-3.5 shrink-0 text-[#B89A62]" />
              Nothing you did caused this, and no data was lost.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
