import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add Service",
  description: "Create a new wedding service listing on WedPlan.",
};

export default function NewServiceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
