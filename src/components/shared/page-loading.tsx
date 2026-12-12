import { Loader2, Sparkles } from "lucide-react";

type PageLoadingProps = {
  title?: string;
  description?: string;
};

// Shared loading UI used by every `loading.tsx` file so the whole site shows
// the same branded loading state while server-rendered pages stream in.
export function PageLoading({
  title = "Loading WedPlan",
  description = "Just a moment while we get everything ready for you.",
}: PageLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-[60vh] w-full items-center justify-center bg-[#F8F7F0] px-4 py-16"
    >
      <div className="w-full max-w-md text-center">
        <div className="relative mx-auto flex size-16 items-center justify-center rounded-2xl border border-[#B89A62]/30 bg-[#FBF7ED] shadow-sm">
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-ping rounded-2xl bg-[#B89A62]/10"
          />
          <Loader2 className="size-7 animate-spin text-[#344B3D]" />
        </div>

        <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#B89A62]/30 bg-white/70 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[1.8px] text-[#526B5A]">
          <Sparkles className="size-3.5 text-[#B89A62]" />
          WedPlan
        </p>

        <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#344B3D]">
          {title}
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#777A6D]">
          {description}
        </p>

        <div
          aria-hidden="true"
          className="mx-auto mt-7 w-full max-w-xs space-y-2.5"
        >
          <div className="mx-auto h-3 w-3/4 animate-pulse rounded-full bg-[#E5E2D5]" />
          <div className="mx-auto h-3 w-full animate-pulse rounded-full bg-[#E5E2D5]" />
          <div className="mx-auto h-3 w-5/6 animate-pulse rounded-full bg-[#E5E2D5]" />
        </div>
      </div>
    </div>
  );
}
