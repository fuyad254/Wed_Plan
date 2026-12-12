import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  BadgeCheck,
  Check,
  Crown,
  Sparkles,
  X,
} from "lucide-react";

import { auth } from "@/app/lib/auth";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Subscription",
  description: "View your WedPlan vendor plan and upgrade to Premium for more features.",
};

type PlanId = "free" | "premium";

const plans: Array<{
  id: PlanId;
  name: string;
  price: string;
  priceNote: string;
  description: string;
  badge?: string;
  features: Array<{ label: string; included: boolean }>;
}> = [
  {
    id: "free",
    name: "Free Plan",
    price: "$0",
    priceNote: "Forever",
    description:
      "Everything you need to get started and receive booking requests from couples.",
    features: [
      { label: "Maximum 3 active services", included: true },
      { label: "Basic vendor dashboard", included: true },
      { label: "Booking request management", included: true },
      { label: "Unlimited active services", included: false },
      { label: "Premium vendor badge", included: false },
    ],
  },
  {
    id: "premium",
    name: "Premium Plan",
    price: "Premium",
    priceNote: "One-time upgrade",
    description:
      "Unlock unlimited listings and stand out with a premium vendor badge.",
    badge: "Recommended",
    features: [
      { label: "Unlimited active services", included: true },
      { label: "Premium vendor badge", included: true },
      { label: "All Free Plan features", included: true },
      { label: "Maximum 3 active services", included: false },
    ],
  },
];

const normalizePlan = (value: unknown): PlanId => {
  return value === "premium" ? "premium" : "free";
};

const SubscriptionPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const currentPlan = normalizePlan(session.user.subscriptionPlan);
  const isPremium = currentPlan === "premium";

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#B89A62]/30 bg-[#FBF7ED] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[1.6px] text-[#7A6440]">
            <Sparkles className="size-3.5 text-[#B89A62]" />
            Vendor plans
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#344B3D] sm:text-3xl">
            Subscription
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#777A6D]">
            Choose the plan that fits your business. Upgrade to Premium to list
            unlimited services and get a premium vendor badge.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#E5E2D5] bg-white px-4 py-2.5 text-sm shadow-sm">
          <span className="text-[#777A6D]">Current plan:</span>
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              isPremium ? "text-[#7A6440]" : "text-[#344B3D]"
            }`}
          >
            {isPremium ? <Crown className="size-4 text-[#B89A62]" /> : null}
            {isPremium ? "Premium" : "Free"}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {plans.map((plan) => {
          const isCurrent = plan.id === currentPlan;
          const isPremiumPlan = plan.id === "premium";

          return (
            <div
              key={plan.id}
              className={`relative overflow-hidden rounded-3xl border bg-white shadow-sm ${
                isPremiumPlan
                  ? "border-[#B89A62]/40 ring-1 ring-[#B89A62]/15"
                  : "border-[#E5E2D5]"
              }`}
            >
              {plan.badge ? (
                <div className="absolute right-5 top-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B89A62]/30 bg-[#FBF7ED] px-3 py-1 text-[10px] font-semibold uppercase tracking-[1.2px] text-[#7A6440]">
                    <Crown className="size-3 text-[#B89A62]" />
                    {plan.badge}
                  </span>
                </div>
              ) : null}

              <div
                className={`border-b px-6 py-6 sm:px-8 ${
                  isPremiumPlan
                    ? "border-[#EADFC6] bg-[#FBF7ED]"
                    : "border-[#ECEAE1] bg-[#F8F7F0]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                      isPremiumPlan
                        ? "bg-[#344B3D] text-[#E8D5A7]"
                        : "bg-[#EAEDE5] text-[#526B5A]"
                    }`}
                  >
                    {isPremiumPlan ? (
                      <Crown className="size-5" />
                    ) : (
                      <BadgeCheck className="size-5" />
                    )}
                  </div>

                  <div className="min-w-0 pr-20">
                    <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-[#8A8D82]">
                      {plan.name}
                    </p>
                    <div className="mt-2 flex items-end gap-2">
                      <p className="text-3xl font-bold tracking-tight text-[#344B3D]">
                        {plan.price}
                      </p>
                      <p className="mb-1 text-xs font-medium text-[#777A6D]">
                        {plan.priceNote}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-4 max-w-sm text-sm leading-6 text-[#777A6D]">
                  {plan.description}
                </p>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
                  What&apos;s included
                </p>

                <ul className="mt-4 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature.label} className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${
                          feature.included
                            ? "bg-[#E7EFE8] text-[#4E7A5A]"
                            : "bg-[#F3F1E8] text-[#A7A79A]"
                        }`}
                      >
                        {feature.included ? (
                          <Check className="size-3" />
                        ) : (
                          <X className="size-3" />
                        )}
                      </span>
                      <span
                        className={`text-sm leading-6 ${
                          feature.included
                            ? "text-[#344B3D]"
                            : "text-[#8A8D82]"
                        }`}
                      >
                        {feature.label}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 border-t border-[#ECEAE1] pt-6">
                  {isCurrent ? (
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex h-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-5 text-sm font-semibold text-emerald-700">
                        <Check className="mr-2 size-4" />
                        Current plan
                      </span>
                      {isPremiumPlan ? (
                        <p className="text-xs text-[#777A6D]">
                          You have access to all premium features.
                        </p>
                      ) : null}
                    </div>
                  ) : isPremiumPlan ? (
                    <form action="/api/checkout_sessions" method="POST">
                      <Button
                        type="submit"
                        className="h-11 w-full cursor-pointer rounded-xl bg-[#344B3D] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#526B5A]"
                      >
                        <Crown className="size-4 text-[#E8D5A7]" />
                        Upgrade to Premium
                      </Button>
                    </form>
                  ) : (
                    <div className="inline-flex h-11 items-center rounded-xl border border-[#E5E2D5] bg-[#F8F7F0] px-5 text-sm font-medium text-[#777A6D]">
                      Free plan included
                    </div>
                  )}

                  {isPremiumPlan && !isCurrent ? (
                    <p className="mt-3 text-center text-[11px] leading-5 text-[#8A8D82]">
                      You&apos;ll be redirected to secure checkout to complete
                      your upgrade.
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-[#E5E2D5] bg-white px-5 py-4 text-sm text-[#777A6D] shadow-sm">
        <p>
          <span className="font-semibold text-[#344B3D]">Note:</span> Premium
          unlocks unlimited active services. Free vendors can keep up to{" "}
          <span className="font-medium text-[#344B3D]">3 active services</span>{" "}
          at a time.
        </p>
      </div>
    </div>
  );
};

export default SubscriptionPage;
