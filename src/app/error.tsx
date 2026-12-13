"use client";

import AppErrorFallback from "@/components/shared/app-error-fallback";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return <AppErrorFallback error={error} retry={retry} />;
}
