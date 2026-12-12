import { PageLoading } from "@/components/shared/page-loading";

export default function Loading() {
  return (
    <PageLoading
      title="Loading booking requests"
      description="Fetching the latest requests from your customers."
    />
  );
}
