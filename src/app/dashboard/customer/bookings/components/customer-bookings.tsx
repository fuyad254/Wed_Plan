"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Clock3,
  Loader2,
  MapPin,
  Store,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { IBooking } from "@/type/booking";
import Image from "next/image";
import { cencelBookingFormCustomerDashboard } from "@/api/apiCall";
import toast from "react-hot-toast";

// Extended shape because the API may return populated booking fields
// (service image, vendor info, booking id) in addition to the base IBooking.
export type CustomerBooking = IBooking & {
  _id?: string;
  id?: string;
  image?: string;
  serviceImage?: string;
  vendorName?: string;
  vendorEmail?: string;
};

type CustomerBookingsProps = {
  bookings: CustomerBooking[];
};

const formatDate = (value?: string) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const getBookingId = (booking: CustomerBooking) =>
  booking._id ?? booking.id ?? "";

const getStatusStyles = (status: string) => {
  switch (status.toLowerCase()) {
    case "pending":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "approved":
    case "confirmed":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "cancelled":
    case "canceled":
      return "border-red-200 bg-red-50 text-red-600";
    case "completed":
      return "border-sky-200 bg-sky-50 text-sky-700";
    default:
      return "border-[#E5E2D5] bg-[#F8F7F0] text-[#526B5A]";
  }
};

const formatStatus = (status?: string) => {
  if (!status) return "Unknown";
  return status
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

export function CustomerBookings({ bookings }: CustomerBookingsProps) {
  const router = useRouter();
  const [items, setItems] = useState<CustomerBooking[]>(bookings);
  // Tracks which booking is currently being cancelled so only that button shows loading.
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Cancel handler for a pending booking request.
  // This is where the delete/cancel API should be connected.
  
  const handleCancelBooking = async (booking: CustomerBooking) => {
    const bookingId = getBookingId(booking);
    if (!bookingId) {
      const message = "Booking ID is missing. Unable to cancel this booking.";
      setActionError(message);
      toast.error(message);
      return;
    }

    // Safety guard: only pending bookings can be cancelled from the UI.
    if (booking.status?.toLowerCase() !== "pending") return;

    // const confirmed = window.confirm(
    //   "Are you sure you want to cancel this booking request?",
    // );
    // if (!confirmed) return;

    setCancellingId(bookingId);
    setActionError(null);

    try {
      
      // CHANGED: use the resolved id (supports both _id and id) and refresh so
      // the service details page picks up the cancellation from the backend.
      const result = await cencelBookingFormCustomerDashboard(bookingId);

      if (!result) {
        throw new Error("Unable to cancel this booking. Please try again.");
      }

      setItems((current) =>
        current.map((item) =>
          getBookingId(item) === bookingId
            ? { ...item, status: "cancelled" }
            : item,
        ),
      );
      toast.success("Booking request cancelled successfully.");
      router.refresh();
    } catch (error) {
      // Show a meaningful error when the cancel API fails.
      const message =
        error instanceof Error
          ? error.message
          : "Unable to cancel this booking. Please try again.";
      setActionError(message);
      toast.error(message);
    } finally {
      setCancellingId(null);
    }
  };
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#344B3D]">
          My Bookings
        </h1>
        <p className="mt-2 text-sm text-[#777A6D]">
          Show all booking requests submitted by the logged-in customer.
        </p>
      </div>

      {actionError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {actionError}
        </div>
      ) : null}

      {items.length === 0 ? (
        <Card className="border-[#E5E2D5] bg-white">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAEDE5] text-[#526B5A]">
              <CalendarDays className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-[#344B3D]">
              No bookings yet
            </h2>
            <p className="mt-2 max-w-md text-sm leading-7 text-[#777A6D]">
              Your booking requests will appear here after you book a service.
            </p>
            <Button
              
              className="mt-6 bg-[#344B3D] text-white hover:bg-[#526B5A]"
            >
              <Link href="/services">Browse Services</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((booking, index) => {
            const bookingId = getBookingId(booking);
            const status = booking.status ?? "unknown";
            const isPending = status.toLowerCase() === "pending";
            const isCancelling = cancellingId === bookingId;
            const serviceImage =
              booking.serviceImage?.trim() ||
              booking.image?.trim() ||
              "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80";
            const vendorName = booking.vendorName?.trim() || "Vendor";
            const vendorEmail = booking.vendorEmail?.trim();

            return (
              <Card
                key={bookingId || `${booking.serviceId}-${index}`}
                className="overflow-hidden border-[#E5E2D5] bg-white shadow-sm"
              >
                <CardContent className="p-0">
                  <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-start">
                    <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-[#EAEDE5] lg:h-40 lg:w-56">
                      <Image
                        width={20}
                        height={20}
                        src={serviceImage}
                        alt={booking.serviceName || "Booked service"}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]">
                            Service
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

                      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-2xl border border-[#ECEAE1] bg-[#F8F7F0] p-4">
                          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                            <Store className="size-3.5 text-[#B89A62]" />
                            Vendor
                          </p>
                          <p className="mt-2 text-sm font-semibold text-[#344B3D]">
                            {vendorName}
                          </p>
                          {vendorEmail ? (
                            <p className="mt-1 truncate text-xs text-[#777A6D]">
                              {vendorEmail}
                            </p>
                          ) : null}
                        </div>

                        <div className="rounded-2xl border border-[#ECEAE1] bg-[#F8F7F0] p-4">
                          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                            <CalendarDays className="size-3.5 text-[#B89A62]" />
                            Event Date
                          </p>
                          <p className="mt-2 text-sm font-semibold text-[#344B3D]">
                            {formatDate(booking.bookingDate)}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-[#ECEAE1] bg-[#F8F7F0] p-4">
                          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                            <MapPin className="size-3.5 text-[#B89A62]" />
                            Event Location
                          </p>
                          <p className="mt-2 text-sm font-semibold text-[#344B3D]">
                            {booking.eventLocation || "Not specified"}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-[#ECEAE1] bg-[#F8F7F0] p-4">
                          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                            <Clock3 className="size-3.5 text-[#B89A62]" />
                            Booking Request Date
                          </p>
                          <p className="mt-2 text-sm font-semibold text-[#344B3D]">
                            {formatDate(booking.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-col gap-3 border-t border-[#ECEAE1] pt-5 sm:flex-row sm:items-center sm:justify-end">
                        {/* View booking details: links to the booked service details page. */}
                        <Button
                          
                          variant="outline"
                          className="border-[#D9D8C8] bg-white text-[#344B3D] hover:bg-[#F8F7F0]"
                        >
                          <Link
                            href={
                              booking.serviceId
                                ? `/services/${booking.serviceId}`
                                : "/dashboard/customer/bookings"
                            }
                          >
                            View Booking Details
                          </Link>
                        </Button>

                        {/* Cancel action is shown only for pending booking requests. */}
                        {isPending ? (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => void handleCancelBooking(booking)}
                            disabled={isCancelling}
                            className="border-red-200 cursor-pointer bg-white text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            {isCancelling ? (
                              <>
                                <Loader2 className="size-4 animate-spin" />
                                Cancelling...
                              </>
                            ) : (
                              <>
                                <XCircle className="size-4" />
                                Cancel Booking
                              </>
                            )}
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
