import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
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

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#FFFFFF",
            color: "#344B3D",
            border: "1px solid #E5E2D5",
            borderRadius: "12px",
            padding: "12px 16px",
            boxShadow: "0 14px 35px -18px rgba(52, 75, 61, 0.45)",
            fontSize: "14px",
            maxWidth: "420px",
          },
          success: {
            iconTheme: {
              primary: "#526B5A",
              secondary: "#FFFFFF",
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: "#DC2626",
              secondary: "#FFFFFF",
            },
          },
        }}
      />

      </body>
    </html>
  );
}
