import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  CalendarDays,
  Check,
  Clock3,
  Sparkles,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import { getCustomerDashboardOverviewByID } from "@/api/apiCall";
import { auth } from "@/app/lib/auth";
import type { ICustomerDashboardOverview } from "@/type/customer";

// This page reads the session and loads request-time data before it can render,
// so it is intentionally allowed to block instead of being prerendered.
export const instant = false;

const emptyOverview: ICustomerDashboardOverview = {
  bookingCount: 0,
  pendingBookingCount: 0,
  acceptedBookingCount: 0,
  rejectedBookingCount: 0,
};

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

const toCount = (value: unknown) => {
  const count = Number(value);
  return Number.isFinite(count) ? count : 0;
};

// The backend may return the overview object directly or wrap it in
// `data` / `overview`, so normalize both shapes into one predictable object.
const normalizeOverview = (value: unknown): ICustomerDashboardOverview => {
  const outer = asRecord(value);
  const source = asRecord(outer.data ?? outer.overview ?? outer);

  return {
    bookingCount: toCount(source.bookingCount),
    pendingBookingCount: toCount(source.pendingBookingCount),
    acceptedBookingCount: toCount(source.acceptedBookingCount),
    rejectedBookingCount: toCount(source.rejectedBookingCount),
  };
};

type StatCard = {
  label: string;
  value: number;
  hint: string;
  href: string;
  icon: LucideIcon;
  accent: string;
};

const CustomerDashboardPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const customerId = session.user.id ?? session.session.userId;

  let overview = emptyOverview;
  let loadError = "";

  try {
    const data = await getCustomerDashboardOverviewByID(customerId);
    overview = normalizeOverview(data);
  } catch {
    loadError =
      "We could not load your dashboard overview right now. Please make sure the server is running and try again.";
  }

  const stats: StatCard[] = [
    {
      label: "Total Booking Requests",
      value: overview.bookingCount,
      hint: "All booking requests you have made",
      href: "/dashboard/customer/bookings",
      icon: CalendarDays,
      accent: "bg-[#EAEDE5] text-[#526B5A]",
    },
    {
      label: "Pending Bookings",
      value: overview.pendingBookingCount,
      hint: "Waiting for vendor response",
      href: "/dashboard/customer/bookings",
      icon: Clock3,
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Accepted Bookings",
      value: overview.acceptedBookingCount,
      hint: "Approved by vendors",
      href: "/dashboard/customer/bookings",
      icon: Check,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Rejected Bookings",
      value: overview.rejectedBookingCount,
      hint: "Declined by vendors",
      href: "/dashboard/customer/bookings",
      icon: XCircle,
      accent: "bg-red-50 text-red-500",
    },
  ];

  return (
    <main className="min-h-full bg-[#F8F7F0] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#B89A62]/30 bg-[#FBF7ED] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[1.6px] text-[#7A6440]">
            <Sparkles className="size-3.5 text-[#B89A62]" />
            Customer overview
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#344B3D] sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#777A6D]">
            A quick summary of your booking requests and their current status.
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
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors ${stat.accent}`}
                >
                  <stat.icon className="size-5" />
                </span>
              </div>
              <p className="mt-3 text-xs leading-5 text-[#8A8D82]">
                {stat.hint}
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-[#E5E2D5] bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
                <CalendarDays className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#8A8D82]">
                  Ready for your next celebration?
                </p>
                <p className="mt-1.5 text-sm leading-6 text-[#777A6D]">
                  Browse trusted vendors and send a new booking request in just a
                  few steps.
                </p>
              </div>
            </div>

            <Link
              href="/services"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#344B3D] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#526B5A] sm:self-auto"
            >
              Browse Services
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default CustomerDashboardPage;
