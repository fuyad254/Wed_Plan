import type { Metadata } from "next";
import HeroBanner from "@/components/homeSection/banner";
import FeaturedWeddingServices from "../../components/homeSection/featuredWeddingServices";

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
    </>
  );
}
