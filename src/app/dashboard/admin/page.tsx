import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Layers,
  Receipt,
  Sparkles,
  Store,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

import { getAdminDashboardOverviewByID } from "@/api/apiCall";
import type { IAdminDashboardOverview } from "@/type/admin";

// This page reads request-time data before it can render, so it is allowed to
// block navigation instead of being prerendered.
export const instant = false;

const emptyOverview: IAdminDashboardOverview = {
  allRegisteredUser: 0,
  vendorsCount: 0,
  customersCount: 0,
  allService: 0,
  pendingServiceCount: 0,
  allTransaction: 0,
};

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

const toCount = (value: unknown) => {
  const count = Number(value);
  return Number.isFinite(count) ? count : 0;
};

// The backend may return the overview object directly or wrap it in
// `data` / `overview`, so normalize both shapes into one predictable object.
const normalizeOverview = (value: unknown): IAdminDashboardOverview => {
  const outer = asRecord(value);
  const source = asRecord(outer.data ?? outer.overview ?? outer);

  return {
    allRegisteredUser: toCount(source.allRegisteredUser),
    vendorsCount: toCount(source.vendorsCount),
    customersCount: toCount(source.customersCount),
    allService: toCount(source.allService),
    pendingServiceCount: toCount(source.pendingServiceCount),
    allTransaction: toCount(source.allTransaction),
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

const AdminDashboardPage = async () => {
  let overview = emptyOverview;
  let loadError = "";

  try {
    const data = await getAdminDashboardOverviewByID();
    overview = normalizeOverview(data);
  } catch {
    loadError =
      "We could not load the platform overview right now. Please make sure the server is running and try again.";
  }

  const stats: StatCard[] = [
    {
      label: "Total Registered Users",
      value: overview.allRegisteredUser,
      hint: "Every vendor and customer account",
      href: "/dashboard/admin/users",
      icon: Users,
      accent: "bg-[#EAEDE5] text-[#526B5A]",
    },
    {
      label: "Total Vendors",
      value: overview.vendorsCount,
      hint: "Vendors offering services",
      href: "/dashboard/admin/users",
      icon: Store,
      accent: "bg-[#FBF7ED] text-[#B89A62]",
    },
    {
      label: "Total Customers",
      value: overview.customersCount,
      hint: "Customers booking services",
      href: "/dashboard/admin/users",
      icon: UserRound,
      accent: "bg-[#EAEDE5] text-[#526B5A]",
    },
    {
      label: "Total Services",
      value: overview.allService,
      hint: "All services on the platform",
      href: "/dashboard/admin/services",
      icon: Layers,
      accent: "bg-[#EAEDE5] text-[#526B5A]",
    },
    {
      label: "Pending Services",
      value: overview.pendingServiceCount,
      hint: "Waiting for your approval",
      href: "/dashboard/admin/services",
      icon: Clock3,
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Total Transactions",
      value: overview.allTransaction,
      hint: "Vendor subscription payments",
      href: "/dashboard/admin/transactions",
      icon: Receipt,
      accent: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-6">
        <p className="inline-flex items-center gap-2 rounded-full border border-[#B89A62]/30 bg-[#FBF7ED] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[1.6px] text-[#7A6440]">
          <Sparkles className="size-3.5 text-[#B89A62]" />
          Admin overview
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#344B3D] sm:text-3xl">
          Platform Overview
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#777A6D]">
          A quick summary of the users, services, and payments across WedPlan.
        </p>
      </div>

      {loadError ? (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {loadError}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
            <p className="mt-3 text-xs leading-5 text-[#8A8D82]">{stat.hint}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-[#E5E2D5] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
              <Clock3 className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#8A8D82]">
                Services awaiting review
              </p>
              <p className="mt-1.5 text-sm leading-6 text-[#777A6D]">
                {overview.pendingServiceCount > 0
                  ? `${overview.pendingServiceCount.toLocaleString(
                      "en-US",
                    )} service ${
                      overview.pendingServiceCount === 1 ? "is" : "are"
                    } waiting for approval before going live.`
                  : "No services are waiting for review. Everything is up to date."}
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/admin/services"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#344B3D] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#526B5A] sm:self-auto"
          >
            Review services
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
