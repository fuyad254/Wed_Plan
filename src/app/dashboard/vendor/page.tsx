import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  CalendarCheck,
  Check,
  Clock3,
  Crown,
  Layers,
  Sparkles,
  Store,
  type LucideIcon,
} from "lucide-react";

import { getVendorDashboardOverviewByID } from "@/api/apiCall";
import { auth } from "@/app/lib/auth";
import type { IVendorDashboardOverview } from "@/type/vendor";

// This page reads the session and loads request-time data before it can render,
// so it is intentionally allowed to block instead of being prerendered.
export const instant = false;

const emptyOverview: IVendorDashboardOverview = {
  serviceCount: 0,
  activeServiceCount: 0,
  pendingServiceCount: 0,
  acceptedServiceCount: 0,
  subscriptionPlan: "free",
};

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

const toCount = (value: unknown) => {
  const count = Number(value);
  return Number.isFinite(count) ? count : 0;
};

// The backend may return the overview object directly or wrap it in
// `data` / `overview`, so normalize both shapes into one predictable object.
const normalizeOverview = (value: unknown): IVendorDashboardOverview => {
  const outer = asRecord(value);
  const source = asRecord(outer.data ?? outer.overview ?? outer);

  return {
    serviceCount: toCount(source.serviceCount),
    activeServiceCount: toCount(source.activeServiceCount),
    pendingServiceCount: toCount(source.pendingServiceCount),
    acceptedServiceCount: toCount(source.acceptedServiceCount),
    subscriptionPlan:
      source.subscriptionPlan === "premium" ? "premium" : "free",
  };
};

type StatCard = {
  label: string;
  value: number;
  hint: string;
  href: string;
  icon: LucideIcon;
};

const VendorDashboardPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const vendorId = session.user.id ?? session.session.userId;

  let overview = emptyOverview;
  let loadError = "";

  try {
    const data = await getVendorDashboardOverviewByID(vendorId);
    overview = normalizeOverview(data);
  } catch {
    loadError =
      "We could not load your dashboard overview right now. Please make sure the server is running and try again.";
  }

  const stats: StatCard[] = [
    {
      label: "Total Services",
      value: overview.serviceCount,
      hint: "Services you have created",
      href: "/dashboard/vendor/services",
      icon: Layers,
    },
    {
      label: "Active Services",
      value: overview.activeServiceCount,
      hint: "Live and visible to customers",
      href: "/dashboard/vendor/services",
      icon: Store,
    },
    {
      label: "Pending Booking Requests",
      value: overview.pendingServiceCount,
      hint: "Waiting for your response",
      href: "/dashboard/vendor/bookings",
      icon: Clock3,
    },
    {
      label: "Accepted Bookings",
      value: overview.acceptedServiceCount,
      hint: "Requests you have accepted",
      href: "/dashboard/vendor/bookings",
      icon: CalendarCheck,
    },
  ];

  const isPremium = overview.subscriptionPlan === "premium";

  return (
    <main className="min-h-full bg-[#F8F7F0] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#B89A62]/30 bg-[#FBF7ED] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[1.6px] text-[#7A6440]">
            <Sparkles className="size-3.5 text-[#B89A62]" />
            Vendor overview
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#344B3D] sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#777A6D]">
            A quick summary of your services, booking requests, and current
            subscription plan.
          </p>
        </div>

        {loadError ? (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {loadError}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-2xl border border-[#E5E2D5] bg-white p-5 shadow-sm transition-colors hover:border-[#B89A62]/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
                    {stat.label}
                  </p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-[#344B3D]">
                    {stat.value.toLocaleString("en-US")}
                  </p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A] transition-colors group-hover:bg-[#344B3D] group-hover:text-[#E8D5A7]">
                  <stat.icon className="size-5" />
                </span>
              </div>
              <p className="mt-3 text-xs leading-5 text-[#8A8D82]">
                {stat.hint}
              </p>
            </Link>
          ))}
        </div>

        <div
          className={`mt-6 rounded-2xl border p-6 shadow-sm ${
            isPremium
              ? "border-[#B89A62]/40 bg-[#FBF7ED]"
              : "border-[#E5E2D5] bg-white"
          }`}
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                  isPremium
                    ? "bg-[#344B3D] text-[#E8D5A7]"
                    : "bg-[#EAEDE5] text-[#526B5A]"
                }`}
              >
                <Crown className="size-5" />
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#8A8D82]">
                  Current Subscription Plan
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <p className="text-xl font-semibold tracking-tight text-[#344B3D]">
                    {isPremium ? "Premium" : "Free"}
                  </p>
                  {isPremium ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <Check className="size-3" />
                      Current plan
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full border border-[#E5E2D5] bg-[#F8F7F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#777A6D]">
                      Current plan
                    </span>
                  )}
                </div>
                <p className="mt-2 max-w-md text-sm leading-6 text-[#777A6D]">
                  {isPremium
                    ? "You have unlocked unlimited active services and the premium vendor badge."
                    : "Upgrade to Premium to list unlimited services and stand out with a premium vendor badge."}
                </p>
              </div>
            </div>

            {isPremium ? (
              <div className="flex items-center gap-2 self-start rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 sm:self-auto">
                <Check className="size-4" />
                Premium is active
              </div>
            ) : (
              <Link
                href="/dashboard/vendor/subscription"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#344B3D] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#526B5A] sm:self-auto"
              >
                <Crown className="size-4 text-[#E8D5A7]" />
                Upgrade to Premium
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default VendorDashboardPage;
