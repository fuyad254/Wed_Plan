import {
  CalendarDays,
  ClipboardList,
  Heart,
  Lightbulb,
  PiggyBank,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import React from "react";
import Reveal from "@/components/animations/reveal";
import { Stagger, StaggerItem } from "@/components/animations/stagger";

type PlanningTip = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const tips: PlanningTip[] = [
  {
    title: "Set Your Budget First",
    description:
      "Decide on a total budget, then split it across venue, catering, décor, and attire before you start browsing.",
    icon: Wallet,
  },
  {
    title: "Book Key Vendors Early",
    description:
      "Venues and photographers fill up fast in peak season — reserve your favourites as soon as you can.",
    icon: CalendarDays,
  },
  {
    title: "Build Your Guest List",
    description:
      "A realistic guest count shapes your venue size, catering cost, and seating plan from the start.",
    icon: Users,
  },
  {
    title: "Create a Timeline",
    description:
      "Work backwards from your date with milestones for invitations, fittings, and tastings.",
    icon: ClipboardList,
  },
  {
    title: "Prioritise What Matters",
    description:
      "Choose the two or three details you care about most and invest your time and money there.",
    icon: Heart,
  },
  {
    title: "Keep a Little Buffer",
    description:
      "Set aside 10–15% of your budget as a cushion for last-minute surprises and small extras.",
    icon: PiggyBank,
  },
];

const WeddingPlanningTips = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Reveal className="mb-8 max-w-2xl">
        <span className="text-[11px] font-semibold uppercase tracking-[2px] text-[#B89A62]">
          Plan with Confidence
        </span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#344B3D] sm:text-3xl">
          Wedding Planning Tips
        </h2>
        <p className="mt-2 text-sm leading-7 text-[#777A6D]">
          A few simple habits that keep the planning calm, organised, and
          actually enjoyable.
        </p>
      </Reveal>

      <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {tips.map((tip, index) => {
          const Icon = tip.icon;

          return (
            <StaggerItem key={tip.title} className="h-full">
              <article className="group relative flex h-full flex-col rounded-3xl border border-[#E5E2D5] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#B89A62]/40 hover:shadow-xl hover:shadow-[#344B3D]/5">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAEDE5] text-[#344B3D] transition-colors duration-300 group-hover:bg-[#344B3D] group-hover:text-white">
                    <Icon className="h-6 w-6" strokeWidth={1.6} />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[2px] text-[#8A8D82]">
                    Tip {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="mt-5 text-base font-semibold tracking-tight text-[#344B3D]">
                  {tip.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-7 text-[#777A6D]">
                  {tip.description}
                </p>
              </article>
            </StaggerItem>
          );
        })}
      </Stagger>

      {/* Pro tip banner */}
      <Reveal className="mt-8" y={20}>
        <div className="flex flex-col gap-5 rounded-3xl bg-[#344B3D] p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#E8D5A7]">
              <Lightbulb className="h-6 w-6" strokeWidth={1.6} />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[2px] text-[#E8D5A7]">
                Pro Tip
              </p>
              <p className="mt-1 max-w-2xl text-sm leading-7 text-white/80">
                Book your must-have vendors before sending invitations — once the
                date is locked in, you can plan everything else around them.
              </p>
            </div>
          </div>

          <Link
            href="/services"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#344B3D] transition-colors duration-200 hover:bg-[#E8D5A7] md:self-auto"
          >
            Explore Vendors
          </Link>
        </div>
      </Reveal>
    </section>
  );
};

export default WeddingPlanningTips;
