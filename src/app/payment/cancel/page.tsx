import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  CreditCard,
  LifeBuoy,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Payment Cancelled",
  description:
    "Your payment was cancelled. No charges were made. You can return to services and try again whenever you're ready.",
};

interface PaymentCancelPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const getParam = (value: string | string[] | undefined) => {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && raw.trim().length > 0 ? raw.trim() : null;
};

export default async function PaymentCancelPage({
  searchParams,
}: PaymentCancelPageProps) {
  const params = await searchParams;
  const serviceName = getParam(params.serviceName);
  const bookingId = getParam(params.bookingId);

  return (
    <main className="min-h-screen bg-[#F8F7F0]">
      {/* Page hero */}
      <section className="relative overflow-hidden border-b border-[#E5E2D5] bg-[#F3F1E8]">
        <div className="absolute -left-20 -top-16 h-56 w-56 rounded-full bg-[#E8D5A7]/30 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-56 w-56 rounded-full bg-[#F0D8D2]/60 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#526B5A] transition-colors hover:text-[#344B3D]"
          >
            <ArrowLeft className="size-3.5" />
            Back to services
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D8B4A8]/40 bg-white/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[2px] text-[#7A5A52]">
              <CircleAlert className="size-4 text-[#C97B6A]" />
              Payment cancelled
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2D5] bg-white/70 px-3 py-2 text-[11px] font-medium text-[#777A6D]">
              <Sparkles className="size-3.5 text-[#B89A62]" />
              No charge made
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#344B3D] sm:text-4xl lg:text-5xl">
            Your payment was{" "}
            <span className="font-serif italic font-medium text-[#B89A62]">
              cancelled
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#777A6D] sm:text-base">
            No worries — your checkout was cancelled and{" "}
            <span className="font-semibold text-[#344B3D]">
              you haven&apos;t been charged
            </span>
            . If you ran into an issue or changed your mind, you can pick up
            right where you left off whenever you&apos;re ready.
          </p>
        </div>
      </section>

      {/* Details */}
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="overflow-hidden rounded-3xl border border-[#E5E2D5] bg-white shadow-sm">
          <div className="border-b border-[#ECEAE1] bg-[#F3F1E8] px-6 py-6 sm:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-[1.8px] text-[#8A8D82]">
              What happened
            </p>
            <p className="mt-2 text-lg font-semibold tracking-tight text-[#344B3D]">
              The payment didn&apos;t go through
            </p>
            <p className="mt-2 text-sm leading-6 text-[#777A6D]">
              This usually happens when the checkout window is closed before
              completing payment. Your booking details are still safe.
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            {(serviceName || bookingId) && (
              <div className="rounded-2xl border border-[#E5E2D5] bg-[#F8F7F0] p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
                  Booking details
                </p>
                <dl className="mt-3 space-y-2 text-sm">
                  {serviceName ? (
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <dt className="text-[#777A6D]">Service</dt>
                      <dd className="font-semibold text-[#344B3D]">
                        {serviceName}
                      </dd>
                    </div>
                  ) : null}
                  {bookingId ? (
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <dt className="text-[#777A6D]">Booking reference</dt>
                      <dd className="break-all font-mono text-sm font-semibold text-[#344B3D]">
                        {bookingId}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            )}

            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
                  <ShieldCheck className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#344B3D]">
                    No payment was taken
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#777A6D]">
                    Because the checkout wasn&apos;t completed, your card has
                    not been charged.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
                  <CreditCard className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#344B3D]">
                    Ready when you are
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#777A6D]">
                    You can return to your booking and try the payment again at
                    any time.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
                  <LifeBuoy className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#344B3D]">
                    Need help?
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#777A6D]">
                    If something didn&apos;t work as expected, our team is happy
                    to help at{" "}
                    <a
                      href="mailto:support@wedplan.com"
                      className="font-medium text-[#526B5A] underline decoration-[#B89A62]/40 underline-offset-2 hover:text-[#344B3D]"
                    >
                      support@wedplan.com
                    </a>
                    .
                  </p>
                </div>
              </li>
            </ul>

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

        <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#8A8D82]">
          <ShieldCheck className="size-3.5 text-[#B89A62]" />
          Payments are securely processed by Stripe. WedPlan never stores your
          card details.
        </p>
      </section>
    </main>
  );
}
