import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";

import { getServices } from "@/api/apiCall";
import { auth } from "@/app/lib/auth";
import type { IService } from "@/type/service";
import { VendorServices } from "./components/vendor-services";

// This page reads the session and loads request-time data before it can render,
// so it is intentionally allowed to block instead of being prerendered.
export const instant = false;

const MyServicesPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const userId = session.user.id ?? session.session.userId;

  let services: IService[] = [];
  let loadError = "";

  try {
    const data = await getServices(userId);

    if (Array.isArray(data)) {
      services = data as IService[];
    } else {
      loadError =
        "We could not load your services right now. Please try again in a moment.";
    }
  } catch {
    loadError =
      "We could not reach the service server. Please make sure it is running and try again.";
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#344B3D]">
            My Services
          </h1>
          <p className="mt-1 text-sm text-[#777A6D]">
            View, update, and manage the services you offer to customers.
          </p>
        </div>

        <Link
          href="/dashboard/vendor/services/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#526B5A] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#344B3D]"
        >
          <Plus className="size-4" />
          Add Service
        </Link>
      </div>

      {loadError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {loadError}
        </div>
      ) : (
        <VendorServices services={services} />
      )}
    </div>
  );
};

export default MyServicesPage;
