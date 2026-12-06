import { ShieldCheck } from "lucide-react";

import { getAllSetviceOnAdminDashdoard } from "@/api/apiCall";
import type { IService } from "@/type/service";
import { AdminServices } from "./components/admin-services";

// This page reads request-time data before it can render, so it is allowed to
// block navigation instead of being prerendered.
export const instant = false;

const AdminManageServicePage = async () => {
  let services: IService[] = [];
  let loadError = "";

  try {
    const data = await getAllSetviceOnAdminDashdoard();

    // The backend may return a plain array or wrap it as { services } / { data }.
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.services)
        ? data.services
        : Array.isArray(data?.data)
          ? data.data
          : null;

    if (list) {
      services = list as IService[];
    } else {
      loadError =
        "We could not load the submitted services right now. Please try again in a moment.";
    }
  } catch {
    loadError =
      "We could not reach the service server. Please make sure it is running and try again.";
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#344B3D]">
            Manage Services
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#777A6D]">
            Review vendor submissions, approve or reject listings, and keep the
            marketplace accurate.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E5E2D5] bg-white px-3 py-1.5 text-xs font-medium text-[#777A6D]">
          <ShieldCheck className="size-3.5 text-[#526B5A]" />
          Admin control
        </span>
      </div>

      {loadError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {loadError}
        </div>
      ) : (
        <AdminServices services={services} />
      )}
    </div>
  );
};

export default AdminManageServicePage;
