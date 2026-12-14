import { getLetestService } from "@/api/apiCall";
import { IService } from "@/type/service";
import { ArrowRight, MapPin, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import Reveal from "@/components/animations/reveal";
import { Stagger, StaggerItem } from "@/components/animations/stagger";

const FeaturedWeddingServices = async () => {
  const payload = await getLetestService();
  const services: IService[] = Array.isArray(payload)
    ? payload
    : Array.isArray((payload as { services?: unknown })?.services)
      ? ((payload as { services: IService[] }).services)
      : Array.isArray((payload as { data?: unknown })?.data)
        ? ((payload as { data: IService[] }).data)
        : [];

  const getServiceId = (service: IService) => service._id ?? service.id ?? "";

  const formatCategory = (category?: string) => {
    if (!category) return "Service";
    return category
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };
  const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Reveal className="mb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[2px] text-[#B89A62]">
              Wedding Services
            </span>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#344B3D] sm:text-3xl">
              Featured Wedding Services
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#777A6D]">
              Discover trusted vendors and handpicked services to make your big
              day truly unforgettable.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-[#344B3D]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#344B3D] transition-colors duration-200 hover:border-[#344B3D] hover:bg-[#344B3D] hover:text-white sm:self-auto"
          >
            View All Services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Reveal>
      <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {services.map((service: IService, index: number) => {
        const serviceId = getServiceId(service);
        const vendorName = service.vendorName?.trim() || "WedPlan Vendor";
        const vendorInitial = vendorName.charAt(0).toUpperCase() || "V";
        const category = formatCategory(service.category);
        const image =
          service.image?.trim() ||
          "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80";

        return (
          <StaggerItem
            key={serviceId || `${service.serviceName}-${index}`}
            className="h-full"
          >
          <article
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
                    href={serviceId ? `/services/${serviceId}` : "/services"}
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
          </StaggerItem>
        );
      })}
    </Stagger>
    </section>
  );
};

export default FeaturedWeddingServices;
