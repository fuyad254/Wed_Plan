"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import {
  CalendarCheck,
  CalendarDays,
  CircleCheck,
  Info,
  Loader2,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { IService } from "@/type/service";
import { authClient } from "@/app/lib/auth-client";
import { createBookingRequest } from "@/api/apiCall";

type ServiceBookingCardProps = {
  service: IService;
  fallbackId: string;
};

type BookingFeedback = {
  type: "success" | "error" | "info";
  message: string;
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

const bookingStorageChangedEvent = "wedplan-booking-storage-changed";

// CHANGED: booking is now an interactive client component.
// It contains the ready-made onClick handler for the "Book This Service" button.
export function ServiceBookingCard({
  service,
  fallbackId,
}: ServiceBookingCardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<BookingFeedback | null>(null);
  // CHANGED: the booking date is now selected on the page.
  const [bookingDate, setBookingDate] = useState("");
  // Optional message the customer can include with the booking request.
  const [message, setMessage] = useState("");
  const { data: session } = authClient.useSession();

  const isAvailable = (service.isAvailable ?? service.available) !== false;
  const serviceId = service._id ?? service.id ?? fallbackId;
  const bookingStorageKey = `wedplan-booking:${serviceId}:${session?.user?.id ?? "guest"}`;

  const subscribeToBooking = useCallback(
    (onStoreChange: () => void) => {
      const handleStorageChange = (event: Event) => {
        if (
          event.type === bookingStorageChangedEvent ||
          (event instanceof StorageEvent && event.key === bookingStorageKey)
        ) {
          onStoreChange();
        }
      };

      window.addEventListener("storage", handleStorageChange);
      window.addEventListener(bookingStorageChangedEvent, handleStorageChange);
      return () => {
        window.removeEventListener("storage", handleStorageChange);
        window.removeEventListener(bookingStorageChangedEvent, handleStorageChange);
      };
    },
    [bookingStorageKey],
  );
  const getBookingSnapshot = useCallback(() => {
    try {
      return localStorage.getItem(bookingStorageKey) === "1";
    } catch {
      return false;
    }
  }, [bookingStorageKey]);
  const hasBooked = useSyncExternalStore(
    subscribeToBooking,
    getBookingSnapshot,
    () => false,
  );
  const visibleFeedback =
    feedback ??
    (hasBooked
      ? {
          type: "success" as const,
          message: "You have already booked this service.",
        }
      : null);

  // CHANGED: click handler for the booking button.
  // The payload is ready — add your POST API inside the marked TODO block below.
  const handleBookService = async () => {
    if (isSubmitting || !isAvailable || hasBooked) return;

    // CHANGED: booking date is required and must not be in the past.
    if (!bookingDate) {
      setFeedback({
        type: "error",
        message: "Please choose a booking date first.",
      });
      return;
    }

    const selectedDate = new Date(`${bookingDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (Number.isNaN(selectedDate.getTime())) {
      setFeedback({
        type: "error",
        message: "Please choose a valid booking date.",
      });
      return;
    }

    if (selectedDate < today) {
      setFeedback({
        type: "error",
        message: "Please choose today or a future date.",
      });
      return;
    }

    if (!session?.user) {
      setFeedback({
        type: "error",
        message: "Please sign in to book this service.",
      });
      return;
    }

    if (session.user.role !== "customer") {
      setFeedback({
        type: "error",
        message: "Only customers can book this service.",
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    // Send this payload to your booking API.
    // Add more fields here if the backend needs them.
    const bookingPayload = {
      serviceId,
      vendorId: service.vendorId,
      customerId: session.user.id,
      customerEmail: session.user.email,
      serviceName: service.serviceName,
      price: service.price,
      eventLocation: service.location,
      bookingDate,
      message: message.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    try {
      const result = await createBookingRequest(bookingPayload);

      if (!result) {
        throw new Error("Unable to create the booking. Please try again.");
      }

      try {
        localStorage.setItem(bookingStorageKey, "1");
        window.dispatchEvent(new Event(bookingStorageChangedEvent));
      } catch {
        // Ignore storage access issues.
      }

      setFeedback({
        type: "success",
        message: "Booking request sent successfully.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to book this service. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const feedbackStyles =
    feedback?.type === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : feedback?.type === "error"
        ? "border-red-200 bg-red-50 text-red-600"
        : "border-amber-200 bg-amber-50 text-amber-700";

  return (
    <div className="overflow-hidden rounded-3xl border border-[#E5E2D5] bg-white shadow-sm">
      <div className="border-b border-[#ECEAE1] bg-[#F3F1E8] px-6 py-5">
        <p className="text-[11px] font-semibold uppercase tracking-[1.8px] text-[#8A8D82]">
          Starting at
        </p>
        <p className="mt-1.5 text-3xl font-bold tracking-tight text-[#344B3D]">
          {formatPrice(service.price)}
        </p>
        <p className="mt-1 text-xs text-[#777A6D]">
          Final price can vary based on your event needs.
        </p>
      </div>

      <div className="space-y-4 p-6">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5E2D5] bg-[#F8F7F0] px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
              Booking option
            </p>
            <p className="mt-1 text-sm font-semibold text-[#344B3D]">
              {isAvailable ? "Available for booking" : "Currently unavailable"}
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              isAvailable
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-[#E5E2D5] bg-[#ECEAE1] text-[#777A6D]"
            }`}
          >
            {isAvailable ? "Open" : "Closed"}
          </span>
        </div>

        {/* CHANGED: booking date input placed before the booking button. */}
        <div className="space-y-2">
          <label
            htmlFor="booking-date"
            className="block text-sm font-semibold text-[#344B3D]"
          >
            Booking date
          </label>

          <div className="relative">
            <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#B89A62]" />
            <input
              id="booking-date"
              type="date"
              value={bookingDate}
              onChange={(event) => {
                setBookingDate(event.target.value);
                setFeedback(null);
              }}
              disabled={!isAvailable || isSubmitting || hasBooked}
              className="h-12 w-full rounded-xl border border-[#E5E2D5] bg-white pl-10 pr-3 text-sm text-[#344B3D] outline-none transition-colors focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20 disabled:cursor-not-allowed disabled:bg-[#F8F7F0] disabled:text-[#8A8D82]"
            />
          </div>

          <p className="text-[11px] leading-5 text-[#777A6D]">
            Choose the date you want to book this service.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="booking-message"
            className="block text-sm font-semibold text-[#344B3D]"
          >
            Message{" "}
            <span className="font-normal text-[#8A8D82]">(optional)</span>
          </label>

          <textarea
            id="booking-message"
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              setFeedback(null);
            }}
            disabled={!isAvailable || isSubmitting || hasBooked}
            placeholder="Share any details the vendor should know..."
            rows={4}
            className="w-full rounded-xl border border-[#E5E2D5] bg-white px-3 py-3 text-sm text-[#344B3D] outline-none transition-colors placeholder:text-[#A7A99F] focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20 disabled:cursor-not-allowed disabled:bg-[#F8F7F0] disabled:text-[#8A8D82]"
          />
          <p className="text-[11px] leading-5 text-[#777A6D]">
            Add a note for the vendor, such as event size or special requests.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => void handleBookService()}
          disabled={!isAvailable || isSubmitting || hasBooked}
          className="h-12 w-full rounded-xl bg-[#344B3D] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#526B5A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Sending request...
            </>
          ) : hasBooked ? (
            <>
              <CircleCheck className="size-4" />
              Already Booked
            </>
          ) : (
            <>
              <CalendarCheck className="size-4" />
              Book This Service
            </>
          )}
        </Button>

        {visibleFeedback && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-start gap-2 rounded-xl border p-3 text-xs leading-5 ${visibleFeedback.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : visibleFeedback.type === "error" ? "border-red-200 bg-red-50 text-red-600" : "border-amber-200 bg-amber-50 text-amber-700"}`}
          >
            {visibleFeedback.type === "success" ? (
              <CircleCheck className="mt-0.5 size-4 shrink-0" />
            ) : visibleFeedback.type === "error" ? (
              <XCircle className="mt-0.5 size-4 shrink-0" />
            ) : (
              <Info className="mt-0.5 size-4 shrink-0" />
            )}
            <span>{visibleFeedback.message}</span>
          </div>
        )}

        <p className="text-center text-[11px] leading-5 text-[#777A6D]">
          You will not be charged now. The vendor will confirm your booking
          request first.
        </p>
      </div>
    </div>
  );
}
