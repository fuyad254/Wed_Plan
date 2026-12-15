import type { Metadata } from "next";
import {
  getBookingOnCostomerDashboard,
  getServiceDtailsByID,
} from "@/api/apiCall";
import { auth } from "@/app/lib/auth";
import {
  hasActiveBookingForService,
  normalizeBookings,
  type BookingLike,
} from "@/app/lib/bookings";
import type { IService } from "@/type/service";
import {
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  Mail,
  MapPin,
  Store,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ServiceBookingCard } from "./components/service-booking-card";
import { ServiceGallery } from "./components/service-gallery";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

const CATEGORY_LABELS: Record<string, string> = {
  venue: "Venue",
  photography: "Photography",
  catering: "Catering",
  decoration: "Decoration",
  makeup: "Makeup Artist",
};

const formatCategory = (category?: string) => {
  if (!category) return "Service";

  return (
    CATEGORY_LABELS[category] ??
    category
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase())
  );
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

const formatDate = (value?: string) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// CHANGED: the API may return the service directly or wrapped in
// { service }, { data }, or { result }. Normalize it before rendering.
const normalizeServicePayload = (payload: unknown): IService | null => {
  if (!payload || typeof payload !== "object") return null;

  const record = payload as Record<string, unknown>;

  if ("serviceName" in record) return payload as IService;

  for (const key of ["service", "data", "result"]) {
    const nested = record[key];

    if (nested && typeof nested === "object") {
      const service = normalizeServicePayload(nested);

      if (service) return service;
    }
  }

  return null;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;

  try {
    // Skip the protected fetch when signed out; the page handles the redirect
    // (with the correct callbackUrl) so we avoid a token-less redirect here.
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return {
        title: "Service Details",
        description:
          "View wedding service details and book with confidence on WedPlan.",
      };
    }

    const payload = await getServiceDtailsByID(id);
    const service = normalizeServicePayload(payload);

    if (service?.serviceName) {
      const description = service.description?.trim();

      return {
        title: service.serviceName,
        description:
          description && description.length > 0
            ? description.slice(0, 160)
            : `Book ${service.serviceName} on WedPlan.`,
      };
    }
  } catch (error) {
    // Re-throw Next.js navigation errors (redirect/notFound) so they work as intended.
    if (error && typeof error === "object" && "digest" in error) throw error;
    // Fall back to a generic title when service details are unavailable.
  }

  return {
    title: "Service Details",
    description: "View wedding service details and book with confidence on WedPlan.",
  };
}

// CHANGED: supports multiple images when the backend sends `images`.
// The old single `image` field is still used as a fallback.
const getServiceImages = (service: IService) => {
  const extended = service as IService & {
    gallery?: unknown;
    photos?: unknown;
  };

  const values = [
    extended.images,
    extended.gallery,
    extended.photos,
    service.image,
  ];

  const images = values
    .flatMap((value) => {
      if (Array.isArray(value)) return value;
      if (typeof value === "string") return [value];
      return [];
    })
    .filter(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0,
    )
    .map((value) => value.trim());

  return Array.from(new Set(images));
};

async function ServiceDetails({ params }: PageProps) {
  const { id } = await params;

  // Service details require sign-in.
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    redirect(`/sign-in?callbackUrl=/services/${id}`);
  }

  let payload: unknown = null;

  try {
    payload = await getServiceDtailsByID(id);
  } catch (error) {
    // Re-throw Next.js navigation errors (redirect/notFound) so they work as intended.
    if (error && typeof error === "object" && "digest" in error) throw error;
    payload = null;
  }

  const service = normalizeServicePayload(payload);

  if (!service) notFound();

  const images = getServiceImages(service);
  const category = formatCategory(service.category);
  const vendorName = service.vendorName?.trim() || "WedPlan Vendor";
  const vendorInitial = vendorName.charAt(0).toUpperCase() || "V";
  const isAvailable = (service.isAvailable ?? service.available) !== false;

  // CHANGED: the "Already Booked" state now comes from the backend instead of
  // localStorage. We load the signed-in customer's bookings and look for an
  // active (pending/approved/confirmed) booking for this service. Cancelling a
  // booking in the dashboard therefore re-enables the button on the next visit.
  const serviceId = service._id ?? service.id ?? id;
  let alreadyBooked = false;

  try {
    const customerId = session.session?.userId ?? session.user?.id;

    if (customerId && session.user.role==="customer") {
      const result = await getBookingOnCostomerDashboard(customerId);
      alreadyBooked = hasActiveBookingForService(
        normalizeBookings<BookingLike>(result),
        serviceId,
      );
    }
  } catch (error) {
    // Re-throw Next.js navigation errors (redirect/notFound) so they work as intended.
    if (error && typeof error === "object" && "digest" in error) throw error;
    // If the booking lookup fails, keep the service bookable.
    alreadyBooked = false;
  }

  return (
    <main className="min-h-screen bg-[#F8F7F0]">
      {/* Breadcrumb */}
      <div className="border-b border-[#E5E2D5] bg-[#F3F1E8]/70">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-[#777A6D]"
          >
            <Link href="/" className="transition-colors hover:text-[#344B3D]">
              Home
            </Link>
            <ChevronRight className="size-3.5 text-[#B3B5A9]" />
            <Link
              href="/services"
              className="transition-colors hover:text-[#344B3D]"
            >
              Services
            </Link>
            <ChevronRight className="size-3.5 text-[#B3B5A9]" />
            <span className="truncate font-medium text-[#344B3D]">
              {service.serviceName}
            </span>
          </nav>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Service name + quick meta */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B89A62]/30 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#344B3D] shadow-sm">
              <Tag className="size-3.5 text-[#B89A62]" />
              {category}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                isAvailable
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-[#E5E2D5] bg-white text-[#777A6D]"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  isAvailable ? "bg-emerald-500" : "bg-[#B3B5A9]"
                }`}
              />
              {isAvailable ? "Available for booking" : "Currently unavailable"}
            </span>
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#344B3D] sm:text-4xl lg:text-5xl">
              {service.serviceName}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#777A6D]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 shrink-0 text-[#B89A62]" />
                {service.location || "Location not specified"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Store className="size-4 shrink-0 text-[#B89A62]" />
                {vendorName}
              </span>
            </div>
          </div>
        </div>

        {/* Multiple service images */}
        <div className="mt-8">
          <ServiceGallery
            images={images}
            serviceName={service.serviceName}
          />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="space-y-8">
            {/* Description + key details */}
            <section className="rounded-3xl border border-[#E5E2D5] bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-[#344B3D]">
                About this service
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-[#777A6D]">
                {service.description ||
                  "The vendor has not added a description for this service yet."}
              </p>

              <div className="mt-8 grid gap-4 border-t border-[#ECEAE1] pt-8 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#ECEAE1] bg-[#F8F7F0] p-4">
                  <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                    <Tag className="size-3.5 text-[#B89A62]" />
                    Category
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#344B3D]">
                    {category}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#ECEAE1] bg-[#F8F7F0] p-4">
                  <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                    <CircleDollarSign className="size-3.5 text-[#B89A62]" />
                    Price
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#344B3D]">
                    {formatPrice(service.price)}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#ECEAE1] bg-[#F8F7F0] p-4">
                  <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                    <MapPin className="size-3.5 text-[#B89A62]" />
                    Location
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#344B3D]">
                    {service.location || "Not specified"}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#ECEAE1] bg-[#F8F7F0] p-4">
                  <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8A8D82]">
                    <CalendarDays className="size-3.5 text-[#B89A62]" />
                    Availability
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#344B3D]">
                    {isAvailable ? "Available for booking" : "Unavailable"}
                  </p>
                </div>
              </div>
            </section>

            {/* Vendor information */}
            <section className="rounded-3xl border border-[#E5E2D5] bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-[#344B3D]">
                Vendor information
              </h2>

              <div className="mt-5 flex flex-col gap-5 rounded-2xl border border-[#ECEAE1] bg-[#F8F7F0] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#EAEDE5] text-lg font-bold text-[#526B5A] ring-4 ring-white">
                    {vendorInitial}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-[#344B3D]">
                      {vendorName}
                    </p>
                    <p className="mt-1 text-xs text-[#777A6D]">
                      Wedding service vendor
                    </p>
                    {service.vendorEmail ? (
                      <p className="mt-1 truncate text-xs text-[#777A6D]">
                        {service.vendorEmail}
                      </p>
                    ) : null}
                  </div>
                </div>

                {service.vendorEmail ? (
                  <a
                    href={`mailto:${service.vendorEmail}`}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#E5E2D5] bg-white px-4 text-sm font-semibold text-[#344B3D] transition-colors hover:border-[#B89A62]/50 hover:bg-[#F3F1E8]"
                  >
                    <Mail className="size-4 text-[#B89A62]" />
                    Contact vendor
                  </a>
                ) : null}
              </div>

              <p className="mt-4 inline-flex items-center gap-2 text-xs text-[#777A6D]">
                <CalendarDays className="size-3.5 text-[#B89A62]" />
                Service listed on {formatDate(service.createdAt)}
              </p>
            </section>
          </div>

          {/* Price + booking option */}
          <aside className="lg:sticky lg:top-24">
            <ServiceBookingCard
              service={service}
              fallbackId={id}
              alreadyBooked={alreadyBooked}
            />
          </aside>
        </div>
      </section>
    </main>
  );
}

// CHANGED: loading state that matches the new detail page layout.
function ServiceDetailsSkeleton() {
  return (
    <main className="min-h-screen bg-[#F8F7F0]">
      <div className="border-b border-[#E5E2D5] bg-[#F3F1E8]/70">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="h-4 w-52 animate-pulse rounded bg-[#E5E2D5]" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="h-7 w-28 animate-pulse rounded-full bg-[#E5E2D5]" />
        <div className="mt-4 h-11 w-2/3 animate-pulse rounded-lg bg-[#E5E2D5]" />
        <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-[#E5E2D5]" />
        <div className="mt-8 aspect-[16/9] animate-pulse rounded-3xl bg-[#E5E2D5] sm:aspect-[16/8]" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="h-72 animate-pulse rounded-3xl bg-[#E5E2D5]" />
          <div className="h-80 animate-pulse rounded-3xl bg-[#E5E2D5]" />
        </div>
      </div>
    </main>
  );
}

export default function Page({ params }: PageProps) {
  return (
    <Suspense fallback={<ServiceDetailsSkeleton />}>
      <ServiceDetails params={params} />
    </Suspense>
  );
}
