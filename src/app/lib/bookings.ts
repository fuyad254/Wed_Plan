import type { IBooking } from "@/type/booking";

// CHANGED: shared booking helpers so both the customer dashboard and the
// service details page read booking data the same way. The backend may
// return populated documents (e.g. serviceId as an object), so the helpers
// normalize both shapes before comparing.

export type BookingLike = Omit<IBooking, "serviceId" | "customerId"> & {
  _id?: string;
  id?: string;
  serviceId: string | { _id?: string; id?: string };
  customerId?: string | { _id?: string; id?: string };
};

// The API may return an array directly or wrap it in bookings/data/result.
export const normalizeBookings = <T,>(payload: unknown): T[] => {
  if (Array.isArray(payload)) return payload as T[];

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;

    for (const key of ["bookings", "data", "result"]) {
      const value = record[key];
      if (Array.isArray(value)) return value as T[];
    }
  }

  return [];
};

// booking.serviceId can be a plain string or a populated object.
export const getBookingServiceId = (booking: BookingLike) => {
  const value = booking.serviceId;

  if (typeof value === "string") return value;

  return value?._id ?? value?.id ?? "";
};

// CHANGED: only these statuses keep the booking button disabled.
// Cancelled/canceled/rejected/completed bookings allow re-booking.
const ACTIVE_STATUSES = new Set(["pending", "approved", "confirmed"]);

export const hasActiveBookingForService = (
  bookings: BookingLike[],
  serviceId: string,
) =>
  bookings.some(
    (booking) =>
      getBookingServiceId(booking) === serviceId &&
      ACTIVE_STATUSES.has((booking.status ?? "").toLowerCase()),
  );
