import {
  ArrowUpRight,
  Camera,
  Church,
  Flower2,
  Shirt,
  Sparkles,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import React from "react";
import Reveal from "@/components/animations/reveal";
import { Stagger, StaggerItem } from "@/components/animations/stagger";

type ServiceCategory = {
  name: string;
  description: string;
  icon: LucideIcon;
  /** Ready to wire up later — swap in dynamic links or counts whenever you like. */
  href: string;
};

const categories: ServiceCategory[] = [
  {
    name: "Wedding Venues",
    description: "Elegant halls, gardens, and resorts for your big day.",
    icon: Church,
    href: "/services?category=wedding-venues",
  },
  {
    name: "Photography & Videography",
    description: "Capture every precious moment forever.",
    icon: Camera,
    href: "/services?category=photography-videography",
  },
  {
    name: "Catering Services",
    description: "Delicious menus crafted for you and your guests.",
    icon: UtensilsCrossed,
    href: "/services?category=catering-services",
  },
  {
    name: "Decoration & Florist",
    description: "Stunning florals and décor that set the mood.",
    icon: Flower2,
    href: "/services?category=decoration-florist",
  },
  {
    name: "Makeup & Styling",
    description: "Look and feel your absolute best on the day.",
    icon: Sparkles,
    href: "/services?category=makeup-styling",
  },
  {
    name: "Wedding Fashion",
    description: "Dresses, suits, and accessories for the occasion.",
    icon: Shirt,
    href: "/services?category=wedding-fashion",
  },
];

const WeddingServiceCategories = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Reveal className="mb-8">
        <div className="max-w-2xl">
          <span className="text-[11px] font-semibold uppercase tracking-[2px] text-[#B89A62]">
            Browse by Category
          </span>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#344B3D] sm:text-3xl">
            Wedding Service Categories
          </h2>
          <p className="mt-2 text-sm leading-7 text-[#777A6D]">
            Find the perfect vendors for every part of your celebration — from
            the venue to the last dance.
          </p>
        </div>
      </Reveal>

      <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => {
          const Icon = category.icon;

          return (
            <StaggerItem key={category.name} className="h-full">
              <Link
                href={category.href}
                className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5E2D5] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#B89A62]/40 hover:shadow-xl hover:shadow-[#344B3D]/5"
                aria-label={`Explore ${category.name}`}
              >
                {/* Gold accent line on hover */}
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#B89A62]/0 via-[#B89A62]/80 to-[#B89A62]/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <span className="absolute right-6 top-6 text-4xl font-bold tracking-tight text-[#344B3D]/5 transition-colors duration-300 group-hover:text-[#B89A62]/20">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAEDE5] text-[#344B3D] transition-colors duration-300 group-hover:bg-[#344B3D] group-hover:text-white">
                  <Icon className="h-7 w-7" strokeWidth={1.6} />
                </div>

                <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#344B3D]">
                  {category.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-7 text-[#777A6D]">
                  {category.description}
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#526B5A] transition-colors duration-300 group-hover:text-[#B89A62]">
                  Explore Category
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E2D5] bg-[#FBFAF4] transition-all duration-300 group-hover:border-[#B89A62] group-hover:bg-[#B89A62] group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
};

export default WeddingServiceCategories;
