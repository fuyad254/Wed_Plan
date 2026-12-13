import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Search, Heart, Sparkles } from "lucide-react";
import Reveal from "@/components/animations/reveal";
import Float from "@/components/animations/float";

const HeroBanner = () => {
  return (
    <section className="relative overflow-hidden bg-[#F8F7F0]">
      {/* Decorative Elements */}
      <div className="absolute -left-28 top-20 h-72 w-72 rounded-full bg-[#EAEDE5] blur-3xl" />
      <div className="absolute -right-28 bottom-0 h-80 w-80 rounded-full bg-[#E8D5A7]/30 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-2 lg:gap-16">
        {/* Left Content */}
        <div className="relative z-10 text-center lg:text-left">
          <Reveal onMount y={16}>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#B89A62]/30 bg-white/70 px-4 py-2">
              <Sparkles size={16} className="text-[#B89A62]" />
              <span className="text-xs font-semibold uppercase tracking-[2px] text-[#526B5A]">
                Your Dream Wedding Starts Here
              </span>
            </div>
          </Reveal>

          <Reveal onMount delay={0.1} y={20}>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#344B3D] sm:text-5xl lg:text-6xl">
              Plan Your Perfect
              <span className="mt-2 block font-serif italic font-medium text-[#B89A62]">
                Wedding Day
              </span>
              Without the Stress.
            </h1>
          </Reveal>

          <Reveal onMount delay={0.2} y={20}>
            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[#777A6D] md:text-lg lg:mx-0">
              From stunning venues to talented photographers, discover everything
              you need to create the wedding of your dreams. Let WedPlan make your
              special day unforgettable.
            </p>
          </Reveal>

          {/* CTA Buttons */}
          <Reveal onMount delay={0.3} y={20}>
            <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#344B3D] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#344B3D]/15 transition hover:-translate-y-1 hover:bg-[#526B5A]"
              >
                <Search size={18} />
                Explore Services
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/sign-up"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#B89A62] bg-transparent px-7 py-4 text-sm font-semibold text-[#344B3D] transition hover:bg-[#E8D5A7]/30"
              >
                Become a Vendor
                <Heart size={17} />
              </Link>
            </div>
          </Reveal>

          {/* Highlights */}
          <Reveal onMount delay={0.4} y={20}>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-7 lg:justify-start">
              <div>
                <h3 className="text-2xl font-bold text-[#344B3D]">500+</h3>
                <p className="mt-1 text-xs text-[#777A6D]">Trusted Vendors</p>
              </div>

              <div className="h-10 w-px bg-[#DAD8CC]" />

              <div>
                <h3 className="text-2xl font-bold text-[#344B3D]">1K+</h3>
                <p className="mt-1 text-xs text-[#777A6D]">Happy Couples</p>
              </div>

              <div className="h-10 w-px bg-[#DAD8CC]" />

              <div>
                <h3 className="text-2xl font-bold text-[#344B3D]">100%</h3>
                <p className="mt-1 text-xs text-[#777A6D]">Dream Experience</p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right Image */}
        <Reveal
          onMount
          delay={0.25}
          y={30}
          className="relative mx-auto w-full max-w-xl lg:max-w-none"
        >
          <div className="relative">
            <div className="absolute -right-4 -top-4 h-full w-full rounded-[2rem] border-2 border-[#B89A62]/50 sm:-right-5 sm:-top-5" />

            <div className="relative h-[380px] overflow-hidden rounded-[2rem] shadow-2xl shadow-[#344B3D]/15 sm:h-[480px] lg:h-[560px]">
              <Image
                src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85"
                alt="Beautiful wedding ceremony decoration"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#344B3D]/40 via-transparent to-transparent" />
            </div>

            {/* Floating Card */}
            <Float
              distance={6}
              duration={5}
              delay={0.8}
              className="absolute -bottom-6 left-4 flex max-w-[260px] items-center gap-3 rounded-2xl border border-[#E5E2D5] bg-white p-4 shadow-xl sm:-left-8 sm:bottom-10"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EAEDE5]">
                <Heart size={23} className="text-[#B89A62]" fill="currentColor" />
              </div>

              <div>
                <p className="text-sm font-bold text-[#344B3D]">
                  Your Day, Your Way
                </p>
                <p className="mt-1 text-xs text-[#777A6D]">
                  Every detail made special.
                </p>
              </div>
            </Float>

            {/* Decorative Badge */}
            <div className="absolute -right-2 top-8 flex h-20 w-20 rotate-12 flex-col items-center justify-center rounded-full border-4 border-white bg-[#B89A62] text-center text-white shadow-lg sm:-right-5 sm:h-24 sm:w-24">
              <span className="text-xs font-medium">Made with</span>
              <Heart size={19} fill="currentColor" />
              <span className="text-xs font-semibold">Love</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default HeroBanner;
