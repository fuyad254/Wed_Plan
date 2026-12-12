import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vendor Dashboard",
  description: "Manage your services and booking requests on WedPlan.",
};

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
