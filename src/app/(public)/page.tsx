import type { Metadata } from "next";
import HeroBanner from "@/components/homeSection/banner";
import FeaturedWeddingServices from "../../components/homeSection/featuredWeddingServices";
import WeddingServiceCategories from "@/components/homeSection/weddingServiceCategories";
import WhyChooseWedPlan from "@/components/homeSection/whyChooseWedPlan";
import WeddingPlanningTips from "@/components/homeSection/weddingPlanningTips";

export const metadata: Metadata = {
  title: "Home",
  description:
    "Plan your forever with WedPlan. Discover trusted wedding vendors, venues, and services for your special day.",
};

export default function Home() {
  return (
    <>
    <HeroBanner/>
    <FeaturedWeddingServices/>
    <WeddingServiceCategories/>
    <WhyChooseWedPlan/>
    <WeddingPlanningTips/>
    </>
  );
}
