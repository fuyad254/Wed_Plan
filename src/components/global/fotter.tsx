'use client'
import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Heart,
  Mail,
  MapPin,
  Phone,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";

const Footer = () => {
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const handleNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const email = newsletterEmail.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    toast.success(
      "You're subscribed! Wedding inspiration is on its way to your inbox.",
    );
    setNewsletterEmail("");
  };

  return (
    <footer className="bg-[#344B3D] text-[#F8F7F0]">
      {/* Newsletter Section */}
      <div className="border-b border-white/15">
        <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
          <div className="flex flex-col items-center justify-between gap-7 rounded-2xl bg-[#526B5A] p-7 md:flex-row md:p-10">
            <div className="max-w-lg text-center md:text-left">
              <span className="mb-2 block text-sm font-medium uppercase tracking-[3px] text-[#E8D5A7]">
                Stay Connected
              </span>
              <h2 className="text-2xl font-semibold md:text-3xl">
                Make Your Wedding Dreams Come True
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/75">
                Get wedding inspiration, planning tips, and exclusive updates
                delivered to your inbox.
              </p>
            </div>

            <form
              onSubmit={handleNewsletterSubmit}
              className="flex w-full max-w-md items-center rounded-full bg-[#F8F7F0] p-1.5"
            >
              <input
                type="email"
                required
                placeholder="Enter your email"
                value={newsletterEmail}
                onChange={(event) => setNewsletterEmail(event.target.value)}
                className="min-w-0 flex-1 bg-transparent px-4 text-sm text-[#344B3D] outline-none placeholder:text-[#777A6D]"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#B89A62] text-white transition hover:bg-[#A58750]"
              >
                <ArrowRight size={20} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-14 sm:grid-cols-2 md:px-8 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8D5A7] text-[#344B3D]">
              <Heart size={22} fill="currentColor" />
            </span>
            <span className="text-2xl font-bold tracking-wide">
              Wed<span className="text-[#E8D5A7]">Plan</span>
            </span>
          </Link>

          <p className="mt-5 max-w-xs text-sm leading-7 text-white/70">
            Your perfect wedding starts here. Discover trusted vendors, explore
            beautiful venues, and plan every detail of your special day with
            confidence.
          </p>

          <div className="mt-6 flex items-center gap-3">
  {[
    { name: "FB", href: "https://facebook.com" },
    { name: "IG", href: "https://instagram.com" },
    { name: "IN", href: "https://linkedin.com" },
  ].map((social) => (
    <a
      key={social.name}
      href={social.href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-xs font-semibold text-white/80 transition hover:border-[#E8D5A7] hover:bg-[#E8D5A7] hover:text-[#344B3D]"
    >
      {social.name}
    </a>
  ))}
</div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-6 text-lg font-semibold text-[#E8D5A7]">
            Quick Links
          </h3>
          <ul className="space-y-4 text-sm text-white/75">
            <li>
              <Link href="/" className="transition hover:text-[#E8D5A7]">
                Home
              </Link>
            </li>
            <li>
              <Link href="/services" className="transition hover:text-[#E8D5A7]">
                Browse Services
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition hover:text-[#E8D5A7]">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition hover:text-[#E8D5A7]">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/sign-up" className="transition hover:text-[#E8D5A7]">
                Become a Member
              </Link>
            </li>
          </ul>
        </div>

        {/* Services */}
        <div>
          <h3 className="mb-6 text-lg font-semibold text-[#E8D5A7]">
            Explore Services
          </h3>
          <ul className="space-y-4 text-sm text-white/75">
            <li>
              <Link href="/services?category=venue" className="transition hover:text-[#E8D5A7]">
                Wedding Venues
              </Link>
            </li>
            <li>
              <Link href="/services?category=photography" className="transition hover:text-[#E8D5A7]">
                Photography
              </Link>
            </li>
            <li>
              <Link href="/services?category=catering" className="transition hover:text-[#E8D5A7]">
                Catering
              </Link>
            </li>
            <li>
              <Link href="/services?category=decoration" className="transition hover:text-[#E8D5A7]">
                Wedding Decoration
              </Link>
            </li>
            <li>
              <Link href="/services?category=makeup" className="transition hover:text-[#E8D5A7]">
                Makeup Artists
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-6 text-lg font-semibold text-[#E8D5A7]">
            Get In Touch
          </h3>

          <ul className="space-y-5 text-sm text-white/75">
            <li className="flex items-start gap-3">
              <MapPin size={19} className="mt-0.5 shrink-0 text-[#E8D5A7]" />
              <span>Rangpur, Bangladesh</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone size={18} className="shrink-0 text-[#E8D5A7]" />
              <a href="tel:+8801000000000" className="transition hover:text-[#E8D5A7]">
                +880 1000-000000
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={19} className="shrink-0 text-[#E8D5A7]" />
              <a
                href="mailto:support@wedplan.com"
                className="transition hover:text-[#E8D5A7]"
              >
                support@wedplan.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-6 text-center text-xs text-white/60 sm:flex-row md:px-8">
          <p>
            © 2026 WedPlan. All rights reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-5">
            <Link href="/privacy-policy" className="transition hover:text-[#E8D5A7]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-[#E8D5A7]">
              Terms & Conditions
            </Link>
          </div>

          <p>
            Made with <Heart size={12} className="mx-1 inline text-[#E8D5A7]" fill="currentColor" /> for your special day.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
