import type { Metadata } from "next";
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Lock,
  MapPin,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { auth } from "../lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";



export const metadata: Metadata = {
  title: "Secure Checkout",
  description:
    "Review your booking details and complete your payment securely with Stripe on WedPlan.",
};

interface PaymentPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}



// These values can be passed from the booking flow, e.g.
// /payment?serviceName=...&price=...&bookingDate=2026-06-14
// Until then, sensible fallbacks keep the page previewable.
const DEFAULT_PRICE = 1200;
const DEFAULT_SERVICE_NAME = "Wedding service booking";


const getParam = (value: string | string[] | undefined, fallback = "") => {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && raw.trim().length > 0 ? raw.trim() : fallback;
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);

const formatDate = (value: string) => {
  if (!value) return "To be confirmed";

  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value,
  );

  if (Number.isNaN(date.getTime())) return "To be confirmed";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const PaymentPage = async ({ searchParams }: PaymentPageProps) => {

  const session= await auth.api.getSession({
  headers: await headers()
})
if(session?.user.role!=='vendor'){
  redirect('/unauthorized')
}

  const params = await searchParams;

  const rawPrice = Number(getParam(params.price, String(DEFAULT_PRICE)));
  const price =
    Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : DEFAULT_PRICE;

  const serviceName = getParam(params.serviceName, DEFAULT_SERVICE_NAME);
  const bookingDate = getParam(params.bookingDate);
  const eventLocation = getParam(params.eventLocation);
  const bookingId = getParam(params.bookingId);

  const { canceled } = await searchParams;

  if (canceled) {
    console.log(
      "Order canceled -- continue to shop around and check out when you're ready.",
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F7F0]">
      {/* Page hero */}
      <section className="relative overflow-hidden border-b border-[#E5E2D5] bg-[#F3F1E8]">
        <div className="absolute -left-20 -top-16 h-56 w-56 rounded-full bg-[#E8D5A7]/30 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-56 w-56 rounded-full bg-[#DCE6D8]/70 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#526B5A] transition-colors hover:text-[#344B3D]"
          >
            <ArrowLeft className="size-3.5" />
            Back to services
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B89A62]/30 bg-white/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[2px] text-[#526B5A]">
              <Lock className="size-3.5 text-[#B89A62]" />
              Secure checkout
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2D5] bg-white/70 px-3 py-2 text-[11px] font-medium text-[#777A6D]">
              <Sparkles className="size-3.5 text-[#B89A62]" />
              Step 2 of 3
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#344B3D] sm:text-4xl lg:text-5xl">
            Complete your{" "}
            <span className="font-serif italic font-medium text-[#B89A62]">
              payment
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#777A6D] sm:text-base">
            Review your booking details below. When everything looks right, pay
            securely through Stripe to keep your booking moving forward.
          </p>
        </div>
      </section>

      {/* Payment details */}
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="overflow-hidden rounded-3xl border border-[#E5E2D5] bg-white shadow-sm">
          {/* Summary header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECEAE1] bg-[#F3F1E8] px-6 py-6 sm:px-8">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.8px] text-[#8A8D82]">
                <ReceiptText className="size-3.5 text-[#B89A62]" />
                Order summary
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-[#344B3D]">
                {formatPrice(price)}
              </p>
              <p className="mt-1 text-xs text-[#777A6D]">Total due today</p>
            </div>

            <span className="rounded-full border border-[#B89A62]/30 bg-white/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[1.2px] text-[#526B5A]">
              Awaiting payment
            </span>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            {/* Booking details */}
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
                  <Tag className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
                    Service
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#344B3D]">
                    {serviceName}
                  </p>
                </div>
              </div>


              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
                  <CalendarDays className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
                    Event date
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#344B3D]">
                    {formatDate(bookingDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
                  <MapPin className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
                    Location
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#344B3D]">
                    {eventLocation || "To be confirmed"}
                  </p>
                </div>
              </div>

              {bookingId ? (
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
                    <ReceiptText className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
                      Booking reference
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#344B3D]">
                      {bookingId}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Payment method */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E5E2D5] bg-[#F8F7F0] px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#526B5A] ring-1 ring-[#E5E2D5]">
                  <CreditCard className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#344B3D]">
                    Credit or debit card
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#777A6D]">
                    Secure payment handled by Stripe
                  </p>
                </div>
              </div>

              <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[1.2px] text-emerald-700">
                Recommended
              </span>
            </div>

            {/* Totals */}
            <div className="space-y-3 border-t border-[#ECEAE1] pt-6 text-sm">
              <div className="flex items-center justify-between text-[#777A6D]">
                <span>Subtotal</span>
                <span className="font-medium text-[#344B3D]">
                  {formatPrice(price)}
                </span>
              </div>

              <div className="flex items-center justify-between text-[#777A6D]">
                <span>Platform fee</span>
                <span className="font-medium text-emerald-700">Free</span>
              </div>

              <div className="flex items-center justify-between border-t border-[#ECEAE1] pt-3">
                <span className="font-semibold text-[#344B3D]">Total</span>
                <span className="text-lg font-bold text-[#344B3D]">
                  {formatPrice(price)}
                </span>
              </div>
            </div>
          </div>

          {/* Pay action */}
          <div className="border-t border-[#ECEAE1] bg-[#F8F7F0] px-6 py-6 sm:px-8">
            <form action="/api/checkout_sessions" method="POST">
              <section>
                <Button
                  type="submit"
                  role="link"
                  className="h-12 w-full cursor-pointer rounded-xl bg-[#344B3D] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#526B5A]"
                >
                  <Lock className="size-4" />
                  Pay {formatPrice(price)}
                </Button>
              </section>
            </form>

            <p className="mt-3 text-center text-[11px] leading-5 text-[#8A8D82]">
              You&apos;ll be redirected to Stripe&apos;s secure checkout to
              complete your payment.
            </p>

            <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-[#777A6D]">
              <ShieldCheck className="size-3.5 text-[#B89A62]" />
              Encrypted and securely processed. We never store your card
              details.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default PaymentPage;
