import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getBookingRequestOnVandorDashboard } from "@/api/apiCall";
import { auth } from "@/app/lib/auth";
import { normalizeBookings } from "@/app/lib/bookings";

import {
  VendorBookings,
  type VendorBooking,
} from "./components/vendor-bookings";

const ManageBookingRequestPage = async () => {
  // Get the logged-in vendor session on the server.
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const vendorId = session.user.id ?? session.session.userId;

  let bookings: VendorBooking[] = [];
  let loadError = "";

  try {
    // Load booking requests for the logged-in vendor.
    const result = vendorId
      ? await getBookingRequestOnVandorDashboard(vendorId)
      : [];

    // The backend may return an array directly or wrap it in
    // bookings/data/result, so reuse the shared normalizer.
    bookings = normalizeBookings<VendorBooking>(result);
  } catch {
    loadError =
      "We could not load your booking requests right now. Please make sure the server is running and try again.";
  }

  return (
    <main className="min-h-full bg-[#F8F7F0] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {loadError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {loadError}
          </div>
        ) : (
          <VendorBookings bookings={bookings} />
        )}
      </div>
    </main>
  );
};

export default ManageBookingRequestPage;
