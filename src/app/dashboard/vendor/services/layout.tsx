import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Services",
  description: "Manage the wedding services you offer on WedPlan.",
};

export default function VendorServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
