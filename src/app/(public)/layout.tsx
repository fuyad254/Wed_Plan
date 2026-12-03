import type { ReactNode } from "react";
import Navbar from "@/components/global/navbar";
import Fotter from "@/components/global/fotter";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Fotter />
    </>
  );
}
