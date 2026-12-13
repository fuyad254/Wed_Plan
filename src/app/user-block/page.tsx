import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Heart,
  LayoutDashboard,
  LifeBuoy,
  Mail,
  MessageCircle,
  Settings,
  ShieldAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { SignOutButton } from "./components/sign-out-button";

export const metadata: Metadata = {
  title: "Account Blocked",
  description:
    "Your WedPlan account has been blocked. Contact support if you believe this is a mistake.",
};

const restrictedFeatures = [
  {
    icon: LayoutDashboard,
    title: "Dashboard",
    description: "Your personal dashboard and account overview.",
  },
  {
    icon: Calendar,
    title: "Bookings",
    description: "Viewing or managing your wedding bookings.",
  },
  {
    icon: Settings,
    title: "Profile settings",
    description: "Updating your profile details and preferences.",
  },
  {
    icon: MessageCircle,
    title: "Vendor interactions",
    description: "Messaging vendors or booking new services.",
  },
];

export default function UserBlockPage() {
  return (
    <main className="flex-1 bg-[#F8F7F0]">
      {/* Page hero */}
      <section className="relative overflow-hidden border-b border-[#E5E2D5] bg-[#F3F1E8]">
        <div className="absolute -left-24 -top-20 h-64 w-64 rounded-full bg-[#E8D5A7]/30 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-[#F0D8D2]/60 blur-3xl" />

        <div className="relative mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#526B5A] transition-colors hover:text-[#344B3D]"
          >
            <ArrowLeft className="size-3.5" />
            Back to home
          </Link>

          <div className="mt-6 flex flex-col items-center text-center">
            <div className="flex size-20 items-center justify-center rounded-full border border-[#D8B4A8]/60 bg-[#FBEDEA] shadow-sm">
              <ShieldAlert className="size-10 text-[#B4553F]" />
            </div>

            <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#D8B4A8]/50 bg-white/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[2px] text-[#7A5A52]">
              Account suspended
            </span>

            <h1 className="mt-5 max-w-2xl text-3xl font-bold tracking-tight text-[#344B3D] sm:text-4xl lg:text-5xl">
              Your account has been{" "}
              <span className="font-serif italic font-medium text-[#B89A62]">
                blocked
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#777A6D] sm:text-base">
              An administrator has restricted access to your WedPlan account.
              You can still browse our public pages, but you won&apos;t be able
              to use your dashboard or manage bookings until the block is
              removed.
            </p>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="overflow-hidden rounded-3xl border border-[#E5E2D5] bg-white shadow-sm">
          <div className="border-b border-[#ECEAE1] bg-[#F3F1E8] px-6 py-6 sm:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-[1.8px] text-[#8A8D82]">
              What this means
            </p>
            <p className="mt-2 text-lg font-semibold tracking-tight text-[#344B3D]">
              These features are currently unavailable
            </p>
          </div>

          <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
            {restrictedFeatures.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex items-start gap-3 rounded-2xl border border-[#ECEAE1] bg-[#F8F7F0] p-4"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
                    <Icon className="size-4" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#344B3D]">
                      {feature.title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#777A6D]">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-[#ECEAE1] px-6 py-6 sm:px-8">
            <div className="rounded-2xl border border-[#E8D5A7]/50 bg-[#FBF7ED] p-5">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#B89A62]">
                  <LifeBuoy className="size-4" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#344B3D]">
                    Think this is a mistake?
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#777A6D]">
                    If you believe your account was blocked by accident, contact
                    our support team at{" "}
                    <a
                      href="mailto:support@wedplan.com"
                      className="font-medium text-[#526B5A] underline decoration-[#B89A62]/40 underline-offset-2 hover:text-[#344B3D]"
                    >
                      support@wedplan.com
                    </a>{" "}
                    and we&apos;ll help you resolve it.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button
                  render={<a href="mailto:support@wedplan.com" />}
                  className="h-11 w-full cursor-pointer gap-2 rounded-xl bg-[#344B3D] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#526B5A] sm:w-auto"
                >
                  <Mail className="size-4" />
                  Contact support
                </Button>

                <SignOutButton />

                <Button
                  render={<Link href="/" />}
                  variant="ghost"
                  className="h-11 w-full cursor-pointer gap-2 rounded-xl px-5 text-sm font-semibold text-[#526B5A] hover:bg-[#EAEDE5] hover:text-[#344B3D] sm:w-auto"
                >
                  <ArrowLeft className="size-4" />
                  Back to home
                </Button>
              </div>
            </div>

            <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#8A8D82]">
              <Heart className="size-3.5 fill-[#B89A62] text-[#B89A62]" />
              We&apos;re here to help you get back to planning your big day.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
