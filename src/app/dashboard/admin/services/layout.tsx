import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage Services",
  description: "Review and manage wedding services across WedPlan.",
};

export default function AdminServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
