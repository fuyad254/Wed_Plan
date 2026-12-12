import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/app/lib/auth";
import { ProfileSettingsForm } from "./components/profile-settings-form";

// This page reads the session before it can render, so it is allowed to block
// navigation instead of being prerendered.
export const instant = false;

export const metadata: Metadata = {
  title: "Profile Settings",
  description: "Update your name, email address, and profile photo.",
};

const UpdateProfilePage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  return (
    <main className="flex-1 bg-[#F8F7F0] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#B89A62]/30 bg-[#FBF7ED] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[1.6px] text-[#7A6440]">
            Account settings
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#344B3D] sm:text-3xl">
            Profile Settings
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#777A6D]">
            Keep your personal details up to date. Your profile photo and name
            are shown to other people on WedPlan.
          </p>
        </div>

        <ProfileSettingsForm
          user={{
            name: session.user.name ?? "",
            email: session.user.email ?? "",
            image: session.user.image ?? "",
          }}
        />
      </div>
    </main>
  );
};

export default UpdateProfilePage;
