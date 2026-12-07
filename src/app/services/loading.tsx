const CardSkeleton = () => {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5E2D5] bg-white shadow-sm">
      <div className="aspect-[4/3] animate-pulse bg-[#E5E2D5]" />

      <div className="flex flex-1 flex-col p-6">
        <div className="h-6 w-3/4 animate-pulse rounded bg-[#E5E2D5]" />
        <div className="mt-3 flex items-center gap-2">
          <div className="h-4 w-4 animate-pulse rounded bg-[#E5E2D5]" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-[#E5E2D5]" />
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-4 w-full animate-pulse rounded bg-[#E5E2D5]" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-[#E5E2D5]" />
        </div>

        <div className="mt-6 border-t border-[#ECEAE1] pt-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-[#E5E2D5]" />
              <div className="space-y-2">
                <div className="h-3 w-12 animate-pulse rounded bg-[#E5E2D5]" />
                <div className="h-4 w-24 animate-pulse rounded bg-[#E5E2D5]" />
              </div>
            </div>
            <div className="h-10 w-28 animate-pulse rounded-full bg-[#E5E2D5]" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Loading() {
  return (
    <main className="min-h-screen bg-[#F8F7F0]" aria-busy="true">
      <section className="relative overflow-hidden border-b border-[#E5E2D5] bg-[#F3F1E8]">
        <div className="absolute -left-20 -top-16 h-56 w-56 rounded-full bg-[#E8D5A7]/30 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-56 w-56 rounded-full bg-[#DCE6D8]/70 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <div className="h-8 w-56 animate-pulse rounded-full bg-[#E5E2D5]" />

          <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="h-10 w-72 max-w-full animate-pulse rounded-lg bg-[#E5E2D5] sm:h-12" />
              <div className="mt-3 h-10 w-64 max-w-full animate-pulse rounded-lg bg-[#E5E2D5] sm:h-12" />
              <div className="mt-5 space-y-2">
                <div className="h-4 w-full max-w-xl animate-pulse rounded bg-[#E5E2D5]" />
                <div className="h-4 w-5/6 max-w-lg animate-pulse rounded bg-[#E5E2D5]" />
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#E5E2D5] bg-white/80 px-5 py-4 shadow-sm backdrop-blur">
              <div className="h-11 w-11 animate-pulse rounded-xl bg-[#E5E2D5]" />
              <div className="space-y-2">
                <div className="h-7 w-10 animate-pulse rounded bg-[#E5E2D5]" />
                <div className="h-3 w-28 animate-pulse rounded bg-[#E5E2D5]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8">
          <div className="h-8 w-44 animate-pulse rounded bg-[#E5E2D5]" />
          <div className="mt-2 h-4 w-72 max-w-full animate-pulse rounded bg-[#E5E2D5]" />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      </section>
    </main>
  );
}
