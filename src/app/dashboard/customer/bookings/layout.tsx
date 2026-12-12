import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Bookings",
  description: "Track and manage your wedding service bookings on WedPlan.",
};

export default function CustomerBookingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
