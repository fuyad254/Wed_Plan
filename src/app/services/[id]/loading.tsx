import { PageLoading } from "@/components/shared/page-loading";

export default function Loading() {
  return (
    <PageLoading
      title="Loading service details"
      description="Fetching this service's details and availability."
    />
  );
}
