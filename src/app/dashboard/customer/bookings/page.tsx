import { getBookingOnCostomerDashboard } from "@/api/apiCall";
import { auth } from "@/app/lib/auth";
import { normalizeBookings } from "@/app/lib/bookings";
import { headers } from "next/headers";

import {
  CustomerBookings,
  type CustomerBooking,
} from "./components/customer-bookings";

// CHANGED: normalizeBookings now lives in "@/app/lib/bookings" so the
// service details page can share the same response normalization.

const MyBookingPage = async () => {
  // Get the logged-in customer session on the server.
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const customerId = session?.session.userId;

  // Load booking requests for the logged-in customer.
  const result = customerId
    ? await getBookingOnCostomerDashboard(customerId)
    : [];
  const bookings = normalizeBookings<CustomerBooking>(result);

  return (
    <main className="min-h-full bg-[#F8F7F0] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <CustomerBookings bookings={bookings} />
      </div>
    </main>
  );
};

export default MyBookingPage;
