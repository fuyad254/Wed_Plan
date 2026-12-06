import { ShieldCheck } from "lucide-react";

import { getAllUsersOnAdminDashdoard } from "@/api/apiCall";
import type { IUser } from "@/type/user";
import { ManageUsers } from "./components/manage-users";

// This page reads request-time data before it can render, so it is allowed to
// block navigation instead of being prerendered.
export const instant = false;

const ManageUserPage = async () => {
  let users: IUser[] = [];
  let loadError = "";

  try {
    const data = await getAllUsersOnAdminDashdoard();

    // The backend may return a plain array or wrap it as { users } / { data }.
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.users)
        ? data.users
        : Array.isArray(data?.data)
          ? data.data
          : null;

    if (list) {
      users = list as IUser[];
    } else {
      loadError =
        "We could not load the registered users right now. Please try again in a moment.";
    }
  } catch {
    loadError =
      "We could not reach the user server. Please make sure it is running and try again.";
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#344B3D]">
            Manage Users
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#777A6D]">
            View every registered user, search by name or email, filter by
            role, and block or unblock accounts when needed.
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
        /*
         * TODO (functionality): when you add the block / unblock API, pass the
         * handlers down here, for example:
         *
         *   <ManageUsers
         *     users={users}
         *     onBlockUser={(user) => blockUser(user.id)}
         *     onUnblockUser={(user) => unblockUser(user.id)}
         *   />
         *
         * The component already handles loading state, confirmation, and
         * feedback; you only need to supply the request.
         */
        <ManageUsers users={users} />
      )}
    </div>
  );
};

export default ManageUserPage;
