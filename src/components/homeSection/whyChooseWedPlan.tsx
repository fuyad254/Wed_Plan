import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import React from "react";
import Reveal from "@/components/animations/reveal";
import { Stagger, StaggerItem } from "@/components/animations/stagger";

const benefits = [
  {
    title: "Verified & Trusted Vendors",
    description:
      "Every vendor is reviewed and approved before listing, so you can book with confidence.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent Pricing",
    description:
      "Clear starting prices and no hidden fees — know exactly what fits your budget.",
    icon: Wallet,
  },
  {
    title: "Effortless Booking",
    description:
      "Compare services, pick your date, and secure your booking in just a few clicks.",
    icon: CalendarCheck,
  },
  {
    title: "Dedicated Support",
    description:
      "Real people ready to help you plan, from your first search to the final toast.",
    icon: HeartHandshake,
  },
];

const guarantees = [
  "Approved vendors only",
  "Secure online payments",
  "Support at every step",
];

const WhyChooseWedPlan = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
        {/* Intro */}
        <Reveal className="lg:sticky lg:top-24 lg:self-start" y={20}>
          <span className="text-[11px] font-semibold uppercase tracking-[2px] text-[#B89A62]">
            Why WedPlan
          </span>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#344B3D] sm:text-3xl lg:text-4xl">
            Why Choose WedPlan?
          </h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-[#777A6D]">
            Planning a wedding should feel exciting, not overwhelming. We bring
            trusted vendors, honest pricing, and simple tools together in one
            calm, beautifully organised place.
          </p>

          <ul className="mt-6 space-y-3">
            {guarantees.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 text-sm font-medium text-[#344B3D]"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#B89A62]" />
                {item}
              </li>
            ))}
          </ul>

          <Link
            href="/services"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#344B3D] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#526B5A]"
          >
            Start Planning
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        {/* Benefits */}
        <Stagger className="grid gap-5 sm:grid-cols-2">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <StaggerItem key={benefit.title} className="h-full">
                <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5E2D5] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#B89A62]/40 hover:shadow-xl hover:shadow-[#344B3D]/5">
                  <span className="absolute right-6 top-6 text-4xl font-bold tracking-tight text-[#344B3D]/5 transition-colors duration-300 group-hover:text-[#B89A62]/20">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAEDE5] text-[#344B3D] transition-colors duration-300 group-hover:bg-[#344B3D] group-hover:text-white">
                    <Icon className="h-6 w-6" strokeWidth={1.6} />
                  </div>

                  <h3 className="mt-5 text-base font-semibold tracking-tight text-[#344B3D]">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#777A6D]">
                    {benefit.description}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
};

export default WhyChooseWedPlan;
