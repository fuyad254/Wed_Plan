"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

export function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);

    try {
      await authClient.signOut();
      toast.success("You have been signed out.");
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      router.replace("/");
      router.refresh();
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleSignOut}
      disabled={loading}
      className="h-11 w-full cursor-pointer gap-2 rounded-xl border-[#E5E2D5] bg-white px-5 text-sm font-semibold text-[#344B3D] hover:border-[#B89A62]/40 hover:bg-[#F3F1E8] disabled:opacity-60 sm:w-auto"
    >
      {loading ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Signing out...
        </>
      ) : (
        <>
          <LogOut className="size-4" />
          Sign out
        </>
      )}
    </Button>
  );
}
