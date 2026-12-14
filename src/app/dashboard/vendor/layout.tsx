import { requireRole } from "@/app/core/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vendor Dashboard",
  description: "Manage your services and booking requests on WedPlan.",
};

export default async function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole('vendor')
  return children;
}
