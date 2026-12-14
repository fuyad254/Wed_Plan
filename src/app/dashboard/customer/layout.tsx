import { requireRole } from "@/app/core/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Dashboard",
  description: "View your WedPlan activity and bookings at a glance.",
};

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole('customer')
  return children;
}
