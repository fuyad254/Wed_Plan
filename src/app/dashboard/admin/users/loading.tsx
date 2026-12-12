import { PageLoading } from "@/components/shared/page-loading";

export default function Loading() {
  return (
    <PageLoading
      title="Loading users"
      description="Gathering the list of registered users."
    />
  );
}
