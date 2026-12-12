import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CircleCheck,
  Clock3,
  CreditCard,
  Mail,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";

import { stripe } from "@/app/lib/stripe";
import { paymentVerifyAndAddtoDatabase } from "@/api/apiCall";

import { CopyButton } from "./components/copy-button";

export const metadata: Metadata = {
  title: "Payment Confirmed",
  description:
    "Your WedPlan payment was received. Review your receipt and next steps for your booking.",
};

interface PaymentSuccessPageProps {
  searchParams: Promise<{ session_id?: string }>;
}

type CheckoutSession = Awaited<
  ReturnType<typeof stripe.checkout.sessions.retrieve>
>;

const formatAmount = (
  amount: number | null | undefined,
  currency: string | null | undefined,
) => {
  if (amount === null || amount === undefined) return "—";

  const code = (currency ?? "usd").toUpperCase();

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
    }).format(amount / 100);
  } catch {
    return `${(amount / 100).toFixed(2)} ${code}`;
  }
};

const formatDateTime = (unixSeconds: number | null | undefined) => {
  if (!unixSeconds) return "—";

  return new Date(unixSeconds * 1000).toLocaleString("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  });
};

const formatStatus = (value: string | null | undefined) => {
  if (!value) return "Unknown";

  return value
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

function DetailRow({
  label,
  children,
  mono = false,
}: {
  label: string;
  children: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-[#ECEAE1] py-3.5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <dt className="text-[10px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
        {label}
      </dt>
      <dd
        className={`break-all text-sm font-semibold text-[#344B3D] sm:text-right ${
          mono ? "font-mono" : ""
        }`}
      >
        {children}
      </dd>
    </div>
  );
}

function NextStep({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#344B3D]">{title}</p>
        <p className="mt-1 text-xs leading-5 text-[#777A6D]">{children}</p>
      </div>
    </li>
  );
}

function PaymentNotFound() {
  return (
    <main className="min-h-screen bg-[#F8F7F0] px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-md overflow-hidden rounded-3xl border border-[#E5E2D5] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-50 text-red-500">
          <XCircle className="size-7" />
        </div>

        <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#344B3D]">
          We couldn&apos;t find that payment
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#777A6D]">
          The payment link is missing a valid session or has expired. If you
          believe you were charged, please contact our support team and
          we&apos;ll help you sort it out.
        </p>

        <Link
          href="/services"
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#344B3D] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#526B5A]"
        >
          Back to services
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </main>
  );
}

export default async function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  const { session_id } = await searchParams;

  if (!session_id) {
    return <PaymentNotFound />;
  }

  let checkoutSession: CheckoutSession;

  try {
    checkoutSession = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["line_items", "payment_intent"],
    });
  } catch {
    return <PaymentNotFound />;
  }

  const {
    status,
    customer_email,
    payment_status,
    payment_intent,
    amount_total,
    currency,
    created,
    line_items,
  } = checkoutSession;

  if (status === "open") {
    redirect("/");
  }

  const isPaid = status === "complete" && payment_status === "paid";

  if (isPaid) {
    try {
      await paymentVerifyAndAddtoDatabase(session_id);
    } catch (error) {
      // The payment already succeeded on Stripe's side, so don't block the
      // confirmation screen if our database sync has a hiccup.
      console.error("Unable to verify the payment:", error);
    }
  }

  const paymentIntent =
    payment_intent && typeof payment_intent === "object"
      ? payment_intent
      : null;

  const transactionId =
    paymentIntent?.id ??
    (typeof payment_intent === "string" ? payment_intent : null);

  const paidAt = paymentIntent?.created ?? created;
  const lineItems = line_items?.data ?? [];
  const email = customer_email ?? null;
  const statusLabel = isPaid ? "Paid" : formatStatus(payment_status ?? status);

  return (
    <main className="min-h-screen bg-[#F8F7F0]">
      {/* Page hero */}
      <section className="relative overflow-hidden border-b border-[#E5E2D5] bg-[#F3F1E8]">
        <div className="absolute -left-20 -top-16 h-56 w-56 rounded-full bg-[#E8D5A7]/30 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-56 w-56 rounded-full bg-[#DCE6D8]/70 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B89A62]/30 bg-white/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[2px] text-[#526B5A]">
              {isPaid ? (
                <CircleCheck className="size-4 text-emerald-600" />
              ) : (
                <Clock3 className="size-4 text-[#B89A62]" />
              )}
              {isPaid ? "Payment received" : "Payment processing"}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2D5] bg-white/70 px-3 py-2 text-[11px] font-medium text-[#777A6D]">
              <Sparkles className="size-3.5 text-[#B89A62]" />
              Step 3 of 3
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#344B3D] sm:text-4xl lg:text-5xl">
            Your payment is{" "}
            <span className="font-serif italic font-medium text-[#B89A62]">
              {isPaid ? "confirmed" : "processing"}
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#777A6D] sm:text-base">
            {isPaid
              ? "Thank you for your business! A confirmation email will be sent to"
              : "We're waiting for Stripe to confirm this payment. Refresh this page in a moment to see the latest status."}
            {isPaid ? (
              <>
                {email ? (
                  <>
                    {" "}
                    <span className="font-semibold text-[#344B3D]">
                      {email}
                    </span>
                  </>
                ) : (
                  " your inbox"
                )}{" "}
                shortly.
              </>
            ) : null}
          </p>
        </div>
      </section>

      {/* Receipt + next steps */}
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
          {/* Receipt */}
          <div className="overflow-hidden rounded-3xl border border-[#E5E2D5] bg-white shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECEAE1] bg-[#F3F1E8] px-6 py-6 sm:px-8">
              <div>
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.8px] text-[#8A8D82]">
                  <ReceiptText className="size-3.5 text-[#B89A62]" />
                  Payment receipt
                </p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-[#344B3D]">
                  {formatAmount(amount_total, currency)}
                </p>
                <p className="mt-1 text-xs text-[#777A6D]">
                  {isPaid ? "Total paid" : "Total due"}
                </p>
              </div>

              <span
                className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[1.2px] ${
                  isPaid
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-700"
                }`}
              >
                {statusLabel}
              </span>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              {/* Transaction ID */}
              <div className="rounded-2xl border border-[#B89A62]/30 bg-[#FBF7ED] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
                      Transaction ID
                    </p>
                    <p className="mt-1 break-all font-mono text-sm font-semibold text-[#344B3D]">
                      {transactionId ??
                        "Available once Stripe confirms the payment"}
                    </p>
                  </div>

                  {transactionId ? (
                    <CopyButton value={transactionId} />
                  ) : null}
                </div>
              </div>

              {/* Details */}
              <dl className="text-sm">
                <DetailRow label="Status">
                  <span
                    className={
                      isPaid ? "text-emerald-700" : "text-amber-700"
                    }
                  >
                    {statusLabel}
                  </span>
                </DetailRow>

                <DetailRow label="Date">
                  {formatDateTime(paidAt)}
                </DetailRow>

                <DetailRow label="Customer">
                  {email ?? "Not provided"}
                </DetailRow>

                <DetailRow label="Payment method">
                  <span className="inline-flex items-center gap-1.5">
                    <CreditCard className="size-4 text-[#B89A62]" />
                    Card · Secured by Stripe
                  </span>
                </DetailRow>

                <DetailRow label="Checkout session" mono>
                  {session_id}
                </DetailRow>
              </dl>

              {/* Line items */}
              {lineItems.length > 0 ? (
                <div className="rounded-2xl border border-[#E5E2D5] bg-[#F8F7F0] px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
                    Items
                  </p>

                  <ul className="mt-1 divide-y divide-[#E5E2D5]">
                    {lineItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#344B3D]">
                            {item.description ?? "Wedding service"}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#777A6D]">
                            Quantity {item.quantity ?? 1}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-semibold text-[#344B3D]">
                          {formatAmount(item.amount_total, item.currency)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 border-t border-[#ECEAE1] pt-6">
                <Link
                  href="/services"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#344B3D] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#526B5A]"
                >
                  Browse services
                  <ArrowRight className="size-4" />
                </Link>

                <Link
                  href="/dashboard"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E5E2D5] bg-white px-5 text-sm font-semibold text-[#344B3D] transition-colors hover:border-[#B89A62]/40 hover:bg-[#F3F1E8]"
                >
                  Go to dashboard
                </Link>
              </div>
            </div>
          </div>

          {/* Side column */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-[#E5E2D5] bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-lg font-semibold tracking-tight text-[#344B3D]">
                What happens next?
              </h2>

              <ul className="mt-5 space-y-5">
                <NextStep
                  icon={<Mail className="size-4" />}
                  title="Confirmation email"
                >
                  {email
                    ? `A receipt and confirmation are on their way to ${email}.`
                    : "A receipt and confirmation will be sent to your inbox shortly."}
                </NextStep>

                <NextStep
                  icon={<CalendarDays className="size-4" />}
                  title="Booking update"
                >
                  Your booking is being prepared and the vendor will follow up
                  with the next steps.
                </NextStep>

                <NextStep
                  icon={<ShieldCheck className="size-4" />}
                  title="Protected payment"
                >
                  Your payment was processed securely by Stripe. We never store
                  your card details.
                </NextStep>
              </ul>
            </div>

            <div className="rounded-3xl bg-[#344B3D] p-6 text-[#F8F7F0] shadow-sm sm:p-8">
              <div className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#E8D5A7]">
                <Mail className="size-5" />
              </div>

              <h2 className="mt-4 text-lg font-semibold tracking-tight">
                Need a hand?
              </h2>

              <p className="mt-2 text-sm leading-6 text-white/70">
                Have a question about this payment or your booking? Our team is
                happy to help.
              </p>

              <a
                href="mailto:support@wedplan.com"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#E8D5A7] transition-colors hover:text-white"
              >
                support@wedplan.com
                <ArrowRight className="size-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
