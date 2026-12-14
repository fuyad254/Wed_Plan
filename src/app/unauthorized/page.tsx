import type { Metadata } from "next";
import Link from "next/link";
import {
  Calendar,
  Compass,
  Home,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  ShieldX,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Access denied",
  description:
    "You do not have permission to view this page. Head back to WedPlan and keep planning your perfect day.",
};

const helpfulLinks = [
  { href: "/dashboard", label: "Your dashboard", icon: LayoutDashboard, external: false },
  { href: "/services", label: "Browse services", icon: Compass, external: false },
  {
    href: "mailto:support@wedplan.com",
    label: "Contact support",
    icon: LifeBuoy,
    external: true,
  },
];

export default function UnauthorizedPage() {
  return (
    <main className="relative isolate flex-1 overflow-hidden bg-[#F8F7F0]">
      {/* Soft wedding-stationery backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 size-96 rounded-full bg-[#F0D8D2]/45 blur-3xl" />
        <div className="absolute -right-24 top-16 size-96 rounded-full bg-[#E8D5A7]/30 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 size-80 rounded-full bg-[#DCE6D8]/50 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,#D9D8C8_1px,transparent_0)] opacity-40 [background-size:28px_28px]" />
      </div>

      <section className="relative mx-auto grid min-h-[72vh] max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-24">
        {/* Copy */}
        <div className="animate-wed-fade-up text-center motion-reduce:animate-none lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D8B4A8]/40 bg-white/75 px-4 py-2 text-[11px] font-semibold uppercase tracking-[2px] text-[#7A5A52] shadow-sm backdrop-blur">
            <span className="size-1.5 rounded-full bg-[#C97B6A]" />
            403 &mdash; Access denied
          </span>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-[#344B3D] sm:text-5xl lg:text-6xl">
            This door isn&apos;t on
            <span className="mt-2 block font-serif font-medium italic text-[#B89A62]">
              your guest list.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-[#777A6D] lg:mx-0">
            You don&apos;t have permission to view this page. It may be reserved
            for a different account role, or you may need to sign in with the
            right account. Your plans are safe &mdash; let&apos;s get you back
            to the right place.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="/dashboard"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#344B3D] px-6 text-sm font-semibold text-white shadow-sm shadow-[#344B3D]/20 transition-colors hover:bg-[#526B5A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#526B5A] sm:w-auto"
            >
              <LayoutDashboard className="size-4" />
              Go to dashboard
            </Link>

            <Link
              href="/"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#E5E2D5] bg-white/80 px-6 text-sm font-semibold text-[#344B3D] transition-colors hover:border-[#B89A62]/40 hover:bg-[#F3F1E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#526B5A] sm:w-auto"
            >
              <Home className="size-4 text-[#B89A62]" />
              Back to home
            </Link>
          </div>

          <div className="mt-10 border-t border-[#E5E2D5] pt-6">
            <p className="text-[11px] font-semibold uppercase tracking-[1.8px] text-[#8A8D82]">
              Or jump somewhere useful
            </p>
            <nav
              aria-label="Helpful links"
              className="mt-4 flex flex-wrap items-center justify-center gap-2 lg:justify-start"
            >
              {helpfulLinks.map(({ href, label, icon: Icon, external }) => {
                const className =
                  "inline-flex items-center gap-2 rounded-full border border-[#E5E2D5] bg-white/70 px-3.5 py-2 text-xs font-medium text-[#526B5A] transition-colors hover:border-[#B89A62]/40 hover:bg-[#F3F1E8] hover:text-[#344B3D]";

                return external ? (
                  <a key={href} href={href} className={className}>
                    <Icon className="size-3.5 text-[#B89A62]" />
                    {label}
                  </a>
                ) : (
                  <Link key={href} href={href} className={className}>
                    <Icon className="size-3.5 text-[#B89A62]" />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Invitation-style illustration */}
        <div
          aria-hidden="true"
          className="relative mx-auto aspect-square w-full max-w-[24rem] animate-wed-fade-up motion-reduce:animate-none sm:max-w-md"
          style={{ animationDelay: "120ms" }}
        >
          <div className="absolute inset-6 rotate-6 rounded-[2.5rem] border border-[#D8B4A8]/30 bg-white/45" />
          <div className="absolute inset-3 -rotate-3 rounded-[2.5rem] border border-[#E5E2D5] bg-white/70 shadow-xl shadow-[#344B3D]/5 backdrop-blur" />

          <div className="absolute inset-12 animate-wed-spin-slow rounded-full border border-dashed border-[#B89A62]/45 motion-reduce:animate-none" />
          <div className="absolute inset-[19%] rounded-full border border-[#D8B4A8]/25" />

          <div className="absolute inset-[27%] flex items-center justify-center rounded-full bg-[#344B3D] shadow-2xl shadow-[#344B3D]/30">
            <span className="absolute inset-0 animate-wed-pulse-ring rounded-full bg-[#D8B4A8]/30 motion-reduce:animate-none" />
            <div className="relative text-center">
              <ShieldX className="mx-auto size-10 text-[#E8D5A7] sm:size-12" />
              <p className="mt-2 text-5xl font-bold tracking-tight text-[#F8F7F0] sm:text-6xl">
                403
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[3.5px] text-[#E8D5A7]">
                Private event
              </p>
            </div>
          </div>

          {/* Floating stationery labels */}
          <div className="absolute -left-1 top-12 animate-wed-float rounded-2xl border border-[#E5E2D5] bg-white px-3.5 py-2.5 shadow-lg shadow-[#344B3D]/10 motion-reduce:animate-none sm:-left-3">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-[#344B3D]">
              <Lock className="size-3.5 text-[#B89A62]" />
              Invitation only
            </p>
          </div>

          <div className="absolute -right-1 bottom-14 animate-wed-float-slow rounded-2xl border border-[#E5E2D5] bg-white px-3.5 py-2.5 shadow-lg shadow-[#344B3D]/10 motion-reduce:animate-none sm:-right-3">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-[#344B3D]">
              <Calendar className="size-3.5 text-[#B89A62]" />
              Not on the list
            </p>
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-[#B89A62]/30 bg-[#FBF7ED] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[2px] text-[#8A8D82]">
            WedPlan &middot; Forever starts here
          </div>
        </div>
      </section>
    </main>
  );
}
