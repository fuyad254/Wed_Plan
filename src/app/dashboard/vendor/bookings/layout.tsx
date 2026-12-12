import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Booking Requests",
  description: "Review and respond to customer booking requests for your services.",
};

export default function VendorBookingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
