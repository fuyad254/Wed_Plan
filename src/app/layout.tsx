import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Fotter from "@/components/global/fotter";
import Navbar from "@/components/global/navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "WedPlan - Plan Your Forever",
    template: "%s | WedPlan",
  },
  description:
    "Discover trusted wedding vendors, explore beautiful venues, and plan every detail of your special day with WedPlan.",
  applicationName: "WedPlan",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      data-theme="light"
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">

        <Navbar />
      {children}
      <Fotter />

      </body>
    </html>
  );
}
