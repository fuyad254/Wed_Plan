import type { Metadata } from "next";
import { allServices } from "@/api/apiCall";
import type { IService } from "@/type/service";
import { ArrowRight, MapPin, Store, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import ServiceFilters from "./components/service-filters";

export const metadata: Metadata = {
  title: "Browse Services",
  description:
    "Explore trusted wedding venues, photographers, caterers, decorators, and more to plan your perfect day.",
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

const formatCategory = (category?: string) => {
  if (!category) return "Service";
  return category
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getServiceId = (service: IService) => service._id ?? service.id ?? "";

const normalizeServices = (payload: unknown): IService[] => {
  if (Array.isArray(payload)) return payload as IService[];
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.services)) return record.services as IService[];
    if (Array.isArray(record.data)) return record.data as IService[];
    if (Array.isArray(record.result)) return record.result as IService[];
  }
  return [];
};

const priceOf = (service: IService) => Number(service.price) || 0;

const filterKeys = ["search", "category", "location"] as const;

const BrowseServicesPage = async ({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) => {
  const search = await searchParams;

  const sort = typeof search.sort === "string" ? search.sort : "";

  // Only the supported filters are forwarded. `sort` is applied locally below
  // and legacy params (like the removed `budget` filter) are ignored.
  const apiParams = new URLSearchParams();
  filterKeys.forEach((key) => {
    const value = search[key];

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item.trim()) apiParams.append(key, item.trim());
      });
      return;
    }

    if (typeof value === "string" && value.trim()) {
      apiParams.set(key, value.trim());
    }
  });

  const query = apiParams.toString();
  const payload = await allServices(query);

  const services = normalizeServices(payload)
    .filter((service) => {
      const status = String(service.status ?? "").toLowerCase();
      const isApproved = status === "approved";
      const isActive = service.isActive !== false;
      return isApproved && isActive;
    })
    .sort((a, b) => {
      if (sort === "price-asc") return priceOf(a) - priceOf(b);
      if (sort === "price-desc") return priceOf(b) - priceOf(a);
      return 0;
    });

  const hasActiveFilters = filterKeys.some((key) => {
    const value = search[key];
    if (Array.isArray(value)) return value.length > 0;
    return typeof value === "string" && value.trim().length > 0;
  });

  return (
    <main className="min-h-screen bg-[#F8F7F0]">
      {/* Page hero */}
      <section className="relative overflow-hidden border-b border-[#E5E2D5] bg-[#F3F1E8]">
        <div className="absolute -left-20 -top-16 h-56 w-56 rounded-full bg-[#E8D5A7]/30 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-56 w-56 rounded-full bg-[#DCE6D8]/70 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#B89A62]/30 bg-white/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[2px] text-[#526B5A]">
            <span className="size-1.5 rounded-full bg-[#B89A62]" />
            Curated Wedding Services
          </p>

          <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-4xl font-bold tracking-tight text-[#344B3D] sm:text-5xl">
                Find the perfect
                <span className="mt-1 block font-serif italic font-medium text-[#B89A62]">
                  services for your day
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-8 text-[#777A6D]">
                Explore trusted vendors and beautifully crafted wedding
                services, all in one place. Pick the ones that make your
                celebration truly yours.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#E5E2D5] bg-white/80 px-5 py-4 shadow-sm backdrop-blur">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAEDE5] text-[#526B5A]">
                <Store className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none text-[#344B3D]">
                  {services.length}
                </p>
                <p className="mt-1 text-xs font-medium text-[#777A6D]">
                  {services.length === 1
                    ? "Service available"
                    : "Services available"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Listing */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#344B3D]">
              Browse services
            </h2>
            <p className="mt-2 text-sm text-[#777A6D]">
              Handpicked, approved services ready for your wedding plan.
            </p>
          </div>
        </div>

        <div className="mb-8">
          <Suspense fallback={null}>
            <ServiceFilters total={services.length} />
          </Suspense>
        </div>

        {services.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D9D8C8] bg-white/60 px-6 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAEDE5] text-[#526B5A]">
              <Store className="h-7 w-7" />
            </div>
            <h3 className="mt-6 text-xl font-semibold text-[#344B3D]">
              {hasActiveFilters
                ? "No services match your filters"
                : "No services available yet"}
            </h3>
            <p className="mt-3 max-w-md text-sm leading-7 text-[#777A6D]">
              {hasActiveFilters
                ? "Try a different keyword, category, or location, or clear the filters to see every available service."
                : "Approved services will appear here once vendors add them. Please check back soon."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {services.map((service, index) => {
              const serviceId = getServiceId(service);
              const vendorName = service.vendorName?.trim() || "WedPlan Vendor";
              const vendorInitial = vendorName.charAt(0).toUpperCase() || "V";
              const category = formatCategory(service.category);
              const image =
                service.image?.trim() ||
                "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80";

              return (
                <article
                  key={serviceId || `${service.serviceName}-${index}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5E2D5] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#344B3D]/5"
                >
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#EAEDE5]">
                    <Image
                      width={400}
                      height={300}
                      src={image}
                      alt={service.serviceName || "Wedding service"}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1f2f26]/45 via-transparent to-transparent" />

                    <div className="absolute left-4 top-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[#344B3D] shadow-sm backdrop-blur">
                        <Tag className="h-3.5 w-3.5 text-[#B89A62]" />
                        {category}
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-4">
                      <p className="text-xs font-medium uppercase tracking-[1.5px] text-white/80">
                        Starting at
                      </p>
                      <p className="mt-1 text-2xl font-bold text-white">
                        {formatPrice(service.price)}
                      </p>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold leading-snug tracking-tight text-[#344B3D]">
                        {service.serviceName || "Untitled service"}
                      </h3>

                      <div className="mt-3 flex items-center gap-2 text-sm text-[#777A6D]">
                        <MapPin className="h-4 w-4 shrink-0 text-[#B89A62]" />
                        <span className="truncate">
                          {service.location || "Location not specified"}
                        </span>
                      </div>

                      {service.description ? (
                        <p className="mt-4 line-clamp-2 text-sm leading-7 text-[#777A6D]">
                          {service.description}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-6 border-t border-[#ECEAE1] pt-5">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAEDE5] text-sm font-bold text-[#526B5A] ring-2 ring-white">
                            {vendorInitial}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium uppercase tracking-[1.2px] text-[#8A8D82]">
                              Vendor
                            </p>
                            <p className="truncate text-sm font-semibold text-[#344B3D]">
                              {vendorName}
                            </p>
                          </div>
                        </div>

                        <Link
                          href={
                            serviceId ? `/services/${serviceId}` : "/services"
                          }
                          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#344B3D] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#526B5A]"
                          aria-label={`View details for ${service.serviceName || "this service"}`}
                        >
                          View Details
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default BrowseServicesPage;
