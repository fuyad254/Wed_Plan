import { PageLoading } from "@/components/shared/page-loading";

export default function Loading() {
  return (
    <PageLoading
      title="Loading transactions"
      description="Fetching the latest payment activity."
    />
  );
}
