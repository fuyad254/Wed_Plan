"use client";

import { useState, type ReactNode } from "react";
import {
  CalendarDays,
  CircleCheck,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  Store,
  UserRound,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { IBooking } from "@/type/booking";
import { updateBookingStatusAsVendor } from "@/api/apiCall";
import toast from "react-hot-toast";

// CHANGED: the vendor API returns the booking document directly with string
// references (serviceId, customerId) and top-level booking fields. No
// populated customer/service objects are required anymore.
export type VendorBooking = IBooking & {
  _id?: string;
  id?: string;
};

type VendorBookingsProps = {
  bookings: VendorBooking[];
};

type BookingAction = "accept" | "reject";

type Feedback = {
  type: "success" | "error";
  message: string;
};

const getBookingId = (booking: VendorBooking) =>
  booking._id ?? booking.id ?? "";

const formatDate = (value?: string) => {
  if (!value) return "—";

  // Date-only values (YYYY-MM-DD) are parsed as local midnight so the shown
  // day does not shift because of the UTC conversion.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatPrice = (price?: number) => {
  if (price === undefined || price === null) return "—";

  // CHANGED: keep up to 2 decimal places so values such as 1.02 display
  // correctly instead of being rounded to 1.
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);
};

const formatStatus = (status?: string) => {
  if (!status) return "Unknown";

  return status
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getStatusStyles = (status: string) => {
  switch (status.toLowerCase()) {
    case "pending":
      return "border-amber-200 bg-amber-50 text-amber-700";
    // CHANGED: treat accepted (and the equivalent approved/confirmed
    // statuses) as a successful booking request.
    case "accepted":
    case "approved":
    case "confirmed":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    // CHANGED: rejected requests use the same red treatment as cancellations.
    case "rejected":
    case "cancelled":
    case "canceled":
      return "border-red-200 bg-red-50 text-red-600";
    case "completed":
      return "border-sky-200 bg-sky-50 text-sky-700";
    default:
      return "border-[#E5E2D5] bg-[#F8F7F0] text-[#526B5A]";
  }
};

type DetailTileProps = {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
  className?: string;
};

function DetailTile({
  icon: Icon,
  label,
  children,
  className = "",
}: DetailTileProps) {
  return (
    <div
      className={`rounded-2xl border border-[#ECEAE1] bg-[#F8F7F0] p-4 ${className}`}
    >
      <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
        <Icon className="size-3.5 text-[#B89A62]" />
        {label}
      </p>
      <div className="mt-2 text-sm text-[#344B3D]">{children}</div>
    </div>
  );
}

export function VendorBookings({ bookings }: VendorBookingsProps) {
  const [items, setItems] = useState<VendorBooking[]>(bookings);
  const [previousBookings, setPreviousBookings] = useState(bookings);
  // Tracks the booking id and the action currently running so only the
  // affected card shows a loading state.
  const [processing, setProcessing] = useState<{
    bookingId: string;
    action: BookingAction;
  } | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  if (bookings !== previousBookings) {
    setPreviousBookings(bookings);
    setItems(bookings);
  }

  // Shared handler so both action buttons apply the same validation and
  // feedback rules. Only pending requests can move to accepted/rejected.
  const handleBookingStatusUpdate = async (
    booking: VendorBooking,
    nextStatus: "accepted" | "rejected",
  ) => {
    const bookingId = getBookingId(booking);

    if (!bookingId) {
      const message =
        "Booking ID is missing. Unable to process this booking request.";
      setFeedback({
        type: "error",
        message,
      });
      toast.error(message);
      return;
    }

    // Rules: only pending requests can be accepted or rejected. This guard
    // also prevents a second click after the status has changed.
    if ((booking.status ?? "").toLowerCase() !== "pending") return;
    if (processing) return;

    setProcessing({
      bookingId,
      action: nextStatus === "accepted" ? "accept" : "reject",
    });
    setFeedback(null);

    try {
      const result = await updateBookingStatusAsVendor(
        bookingId,
        nextStatus, 
      );
      
      if (!result) {
        throw new Error("Unable to update this booking request.");
      }
      
      
      setItems((current) =>
        current.map((item) =>
          getBookingId(item) === bookingId
            ? { ...item, status: nextStatus }
            : item,
        ),
      );

      setFeedback({
        type: "success",
        message:
          nextStatus === "accepted"
            ? "Booking request accepted successfully."
            : "Booking request rejected successfully.",
      });
      toast.success(
        nextStatus === "accepted"
          ? "Booking request accepted."
          : "Booking request rejected.",
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update this booking request. Please try again.";
      setFeedback({
        type: "error",
        message,
      });
      toast.error(message);
    } finally {
      setProcessing(null);
    }
  };

  // CHANGED: dedicated Accept button handler. The booking request API can be
  // connected inside handleBookingStatusUpdate without touching the UI.
  const handleAcceptBooking = (booking: VendorBooking) =>
    void handleBookingStatusUpdate(booking, "accepted");

  // CHANGED: dedicated Reject button handler. The booking request API can be
  // connected inside handleBookingStatusUpdate without touching the UI.
  const handleRejectBooking = (booking: VendorBooking) =>
    void handleBookingStatusUpdate(booking, "rejected");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#344B3D]">
          Booking Requests
        </h1>
        <p className="mt-2 text-sm text-[#777A6D]">
          Review booking requests for your services and accept or reject them.
        </p>
      </div>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2 rounded-2xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          {feedback.type === "success" ? (
            <CircleCheck className="mt-0.5 size-4 shrink-0" />
          ) : (
            <XCircle className="mt-0.5 size-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      ) : null}

      {items.length === 0 ? (
        <Card className="border-[#E5E2D5] bg-white">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAEDE5] text-[#526B5A]">
              <Inbox className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-[#344B3D]">
              No booking requests yet
            </h2>
            <p className="mt-2 max-w-md text-sm leading-7 text-[#777A6D]">
              Requests from customers will appear here once they book one of
              your services.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((booking, index) => {
            const bookingId = getBookingId(booking);
            const status = booking.status ?? "unknown";
            const isPending = status.toLowerCase() === "pending";
            const isProcessing = processing?.bookingId === bookingId;
            const isAccepting =
              isProcessing && processing?.action === "accept";
            const isRejecting =
              isProcessing && processing?.action === "reject";

            return (
              <Card
                key={bookingId || `${booking.serviceId}-${index}`}
                className="overflow-hidden border-[#E5E2D5] bg-white shadow-sm"
              >
                <CardContent className="p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
                        Service Request
                      </p>
                      <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#344B3D]">
                        {booking.serviceName || "Untitled service"}
                      </h2>
                    </div>

                    <Badge
                      variant="outline"
                      className={getStatusStyles(status)}
                    >
                      {formatStatus(status)}
                    </Badge>
                  </div>

                  <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {/* Customer Information: the booking document stores the
                        customer email directly on customerEmail. */}
                    <DetailTile icon={UserRound} label="Customer Information">
                      <p className="inline-flex max-w-full items-center gap-1.5 font-semibold">
                        <Mail className="size-3.5 shrink-0 text-[#B89A62]" />
                        <span className="truncate">
                          {booking.customerEmail || "Email not provided"}
                        </span>
                      </p>
                    </DetailTile>

                    {/* Service Information: service name and price are stored
                        directly on the booking document. */}
                    <DetailTile icon={Store} label="Service Information">
                      <p className="font-semibold">
                        {booking.serviceName || "Untitled service"}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#526B5A]">
                        {formatPrice(booking.price)}
                      </p>
                    </DetailTile>

                    {/* Event Date */}
                    <DetailTile icon={CalendarDays} label="Event Date">
                      <p className="font-semibold">
                        {formatDate(booking.bookingDate)}
                      </p>
                    </DetailTile>

                    {/* Booking Status */}
                    <DetailTile icon={CircleCheck} label="Booking Status">
                      <Badge
                        variant="outline"
                        className={getStatusStyles(status)}
                      >
                        {formatStatus(status)}
                      </Badge>
                    </DetailTile>

                    {/* Customer Message */}
                    <DetailTile
                      icon={MessageSquare}
                      label="Customer Message"
                      className="md:col-span-2 xl:col-span-2"
                    >
                      {booking.message?.trim() ? (
                        <p className="whitespace-pre-line leading-6 text-[#526B5A]">
                          {booking.message}
                        </p>
                      ) : (
                        <p className="text-[#8A8D82]">No message provided.</p>
                      )}
                    </DetailTile>
                  </div>

                  {isPending ? (
                    <div className="mt-5 flex flex-col gap-3 border-t border-[#ECEAE1] pt-5 sm:flex-row sm:items-center sm:justify-end">
                      <p className="mr-auto text-xs leading-5 text-[#8A8D82]">
                        Only pending requests can be accepted or rejected.
                      </p>

                      {/* CHANGED: Reject action handler is ready for the API. */}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleRejectBooking(booking)}
                        disabled={isProcessing}
                        className="cursor-pointer border-red-200 bg-white text-red-600 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed"
                      >
                        {isRejecting ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            Rejecting...
                          </>
                        ) : (
                          <>
                            <XCircle className="size-4" />
                            Reject
                          </>
                        )}
                      </Button>

                      {/* CHANGED: Accept action handler is ready for the API. */}
                      <Button
                        type="button"
                        onClick={() => handleAcceptBooking(booking)}
                        disabled={isProcessing}
                        className="cursor-pointer bg-[#344B3D] text-white hover:bg-[#526B5A] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isAccepting ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            Accepting...
                          </>
                        ) : (
                          <>
                            <CircleCheck className="size-4" />
                            Accept
                          </>
                        )}
                      </Button>
                    </div>
                  ) : (
                    <div className="mt-5 rounded-xl border border-[#ECEAE1] bg-[#F8F7F0] px-4 py-3 text-xs text-[#777A6D]">
                      This request has already been processed and can no longer
                      be accepted or rejected.
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
