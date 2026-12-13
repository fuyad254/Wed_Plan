"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Ban,
  BadgeCheck,
  CalendarDays,
  CircleCheck,
  Eye,
  Loader2,
  Mail,
  Search,
  ShieldCheck,
  Store,
  User,
  UserCheck,
  Users,
  UserX,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { IUser } from "@/type/user";
import { blockUserAsAdmin } from "@/api/apiCall";
import toast from "react-hot-toast";

// ---------------------------------------------------------------------------
// Types + display helpers
// ---------------------------------------------------------------------------

type UserRole = "customer" | "vendor" | "admin";
type RoleFilter = "all" | UserRole;

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "customer", label: "Customer" },
  { value: "vendor", label: "Vendor" },
  { value: "admin", label: "Admin" },
];

const ROLE_STYLES: Record<UserRole, string> = {
  admin: "border-[#CBDBD0] bg-[#EAEDE5] text-[#344B3D]",
  vendor: "border-amber-200 bg-amber-50 text-amber-700",
  customer: "border-sky-200 bg-sky-50 text-sky-700",
};

const ROLE_ICONS: Record<UserRole, typeof User> = {
  admin: ShieldCheck,
  vendor: Store,
  customer: User,
};

// Thin accent strip on the left edge of each card.
const ROLE_ACCENTS: Record<UserRole, string> = {
  admin: "bg-[#526B5A]",
  vendor: "bg-amber-400",
  customer: "bg-sky-400",
};

// Role icons in the statistics row.
const STAT_ICONS = {
  all: Users,
  customer: User,
  vendor: Store,
  admin: ShieldCheck,
} as const;

// Accept undefined/null so an unexpected API response never crashes the page.
const getUserId = (user?: IUser | null) =>
  user?._id ?? user?.id ?? user?.email ?? "";

const normalizeRole = (role?: string | null): UserRole => {
  const key = String(role ?? "").toLowerCase();

  if (key === "admin" || key === "vendor") return key;

  return "customer";
};

const isUserBlocked = (user: IUser) => user.isBlocked === true;

const getDisplayName = (user: IUser) =>
  user.name?.trim() || user.email?.split("@")[0] || "Unnamed user";

// Used for the avatar fallback when the user has no profile image.
const getInitials = (user: IUser) => {
  const name = getDisplayName(user);
  const parts = name.split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return name.slice(0, 2).toUpperCase();
};

const formatDate = (value?: string) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatPlan = (plan?: string) => {
  const value = plan?.trim();

  if (!value) return "Free";

  return value.charAt(0).toUpperCase() + value.slice(1);
};

// ---------------------------------------------------------------------------
// Small presentational pieces
// ---------------------------------------------------------------------------

function RoleBadge({ role }: { role?: string }) {
  const key = normalizeRole(role);
  const Icon = ROLE_ICONS[key];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${ROLE_STYLES[key]}`}
    >
      <Icon className="size-3" />
      {key}
    </span>
  );
}

function StatusBadge({ blocked }: { blocked: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        blocked
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-emerald-200 bg-emerald-50 text-emerald-700"
      }`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {blocked ? "Blocked" : "Active"}
    </span>
  );
}

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
};

function Modal({ open, title, onClose, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f2a23]/50 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5E2D5] bg-white shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E5E2D5] bg-white px-5 py-4">
          <h2 className="text-lg font-semibold text-[#344B3D]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex size-8 items-center justify-center rounded-full text-[#777A6D] transition-colors hover:bg-[#F8F7F0] hover:text-[#344B3D]"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// Avatar with a graceful fallback to the user's initials.
function UserAvatar({ user, size = "md" }: { user: IUser; size?: "md" | "lg" }) {
  const dimensions = size === "lg" ? "size-16 text-xl" : "size-12 text-sm";

  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={getDisplayName(user)}
        className={`${dimensions} shrink-0 rounded-full border border-[#E5E2D5] object-cover`}
      />
    );
  }

  return (
    <div
      className={`${dimensions} flex shrink-0 items-center justify-center rounded-full border border-[#DCE3D6] bg-[#EAEDE5] font-semibold text-[#526B5A]`}
    >
      {getInitials(user)}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

type ManageUsersProps = {
  users: IUser[];

  /**
   * TODO (block functionality): pass a real handler from the page or call your
   * API directly below. For now the card buttons are fully wired for UI state
   * so you only need to plug in the request.
   */
  onBlockUser?: (user: IUser) => void | Promise<void>;

  /** TODO (unblock functionality): same as `onBlockUser`, for the reverse. */
  onUnblockUser?: (user: IUser) => void | Promise<void>;
};

type Feedback = {
  type: "success" | "error";
  message: string;
};

export function ManageUsers({
  users,
  onBlockUser,
  onUnblockUser,
}: ManageUsersProps) {
  // Local copy of the server list. It mirrors `users` and lets the block /
  // unblock buttons update a single card without a full page refresh.
  const [items, setItems] = useState<IUser[]>(users);
  const [previousUsers, setPreviousUsers] = useState(users);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");

  // User shown in the "View details" modal.
  const [viewing, setViewing] = useState<IUser | null>(null);
  // User waiting for block / unblock confirmation.
  const [actionTarget, setActionTarget] = useState<IUser | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [modalError, setModalError] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  // Keep the list in sync when the page sends fresh server data.
  if (users !== previousUsers) {
    setPreviousUsers(users);
    setItems(users);
  }

  useEffect(() => {
    if (!feedback) return;

    const timeout = setTimeout(() => setFeedback(null), 4000);

    return () => clearTimeout(timeout);
  }, [feedback]);

  const counts = useMemo(() => {
    return items.reduce(
      (accumulator, user) => {
        const role = normalizeRole(user.role);

        accumulator.total += 1;
        accumulator[role] += 1;

        if (isUserBlocked(user)) accumulator.blocked += 1;

        return accumulator;
      },
      { total: 0, customer: 0, vendor: 0, admin: 0, blocked: 0 },
    );
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((user) => {
      const matchesSearch =
        !query ||
        [user.name, user.email].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
        );

      const matchesRole =
        roleFilter === "all" || normalizeRole(user.role) === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [items, search, roleFilter]);

  const hasActiveFilters = search.trim() !== "" || roleFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setRoleFilter("all");
  };

  // -------------------------------------------------------------------------
  // Block / unblock flow
  // The confirmation + loading + feedback UI is already built. Replace the
  // body of this function with your real API call when you implement it.
  // -------------------------------------------------------------------------
  const handleToggleBlock = async () => {
    if (!actionTarget) return;

    const userId = getUserId(actionTarget);
    const blocked = isUserBlocked(actionTarget);

    if (!userId) {
      const message = "This user cannot be updated right now.";
      setModalError(message);
      toast.error(message);
      return;
    }

    setBusyId(userId);
    setModalError("");
    setFeedback(null);

    try {
      const result = await blockUserAsAdmin(userId, !blocked);

      if (!result || typeof result?.error === "string") {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "This user cannot be updated right now.",
        );
      }

      if (blocked) {
        await onUnblockUser?.(actionTarget);
      } else {
        await onBlockUser?.(actionTarget);
      }

      // TODO: remove this local update if your API already re-fetches the
      // list on the server. It keeps the UI responsive until then.
      setItems((previous) =>
        previous.map((item) =>
          getUserId(item) === userId
            ? { ...item, isBlocked: !blocked }
            : item,
        ),
      );
      setViewing((previous) =>
        previous && getUserId(previous) === userId
          ? { ...previous, isBlocked: !blocked }
          : previous,
      );

      const message = `"${getDisplayName(actionTarget)}" has been ${
        blocked ? "unblocked" : "blocked"
      }.`;
      setFeedback({
        type: "success",
        message,
      });
      toast.success(message);
      setActionTarget(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update this user. Please try again.";
      setModalError(message);
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  };

  const statCards: {
    key: RoleFilter;
    label: string;
    value: number;
    icon: typeof Users;
  }[] = [
    { key: "all", label: "Total users", value: counts.total, icon: STAT_ICONS.all },
    {
      key: "customer",
      label: "Customers",
      value: counts.customer,
      icon: STAT_ICONS.customer,
    },
    {
      key: "vendor",
      label: "Vendors",
      value: counts.vendor,
      icon: STAT_ICONS.vendor,
    },
    {
      key: "admin",
      label: "Admins",
      value: counts.admin,
      icon: STAT_ICONS.admin,
    },
  ];

  
  return (




    <>
      {/* Role statistics. Clicking a card filters the list by that role. */}
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          const isActive =
            stat.key === "all"
              ? roleFilter === "all"
              : roleFilter === stat.key;

          return (
            <button
              key={stat.key}
              type="button"
              onClick={() => setRoleFilter(stat.key)}
              aria-pressed={isActive}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left shadow-sm transition-colors ${
                isActive
                  ? "border-[#526B5A] bg-[#EAEDE5]"
                  : "border-[#E5E2D5] bg-white hover:border-[#B8C2B4] hover:bg-[#F8F7F0]"
              }`}
            >
              <span>
                <span className="block text-xs text-[#777A6D]">
                  {stat.label}
                </span>
                <span className="mt-0.5 block text-2xl font-semibold text-[#344B3D]">
                  {stat.value}
                </span>
              </span>
              <span
                className={`flex size-9 items-center justify-center rounded-full ${
                  isActive
                    ? "bg-[#526B5A] text-white"
                    : "bg-[#F8F7F0] text-[#526B5A]"
                }`}
              >
                <Icon className="size-4" />
              </span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`mb-5 flex items-start gap-2 rounded-lg border p-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          {feedback.type === "success" ? (
            <CircleCheck className="mt-0.5 size-4 shrink-0" />
          ) : (
            <Ban className="mt-0.5 size-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Search + role filter toolbar */}
      <div className="mb-5 rounded-2xl border border-[#E5E2D5] bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#777A6D]" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search users by name or email"
              aria-label="Search users by name or email"
              className="h-10 w-full rounded-lg border border-[#E5E2D5] bg-white pl-10 pr-3 text-sm text-[#344B3D] outline-none transition-colors placeholder:text-[#A6AC9E] focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20"
            />
          </div>

          <div className="flex gap-3">
            <select
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value as RoleFilter)
              }
              aria-label="Filter users by role"
              className="h-10 w-full rounded-lg border border-[#E5E2D5] bg-white px-3 text-sm text-[#344B3D] outline-none transition-colors focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20 sm:w-44"
            >
              <option value="all">All roles</option>
              {ROLE_OPTIONS.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="h-10 rounded-lg border-[#E5E2D5] px-3 text-[#344B3D] hover:bg-[#F8F7F0]"
              >
                <X className="size-3.5" />
                Clear
              </Button>
            )}
          </div>
        </div>

        <p className="mt-3 text-xs text-[#777A6D]">
          Showing{" "}
          <span className="font-semibold text-[#344B3D]">
            {filteredItems.length}
          </span>{" "}
          of {items.length} registered user{items.length === 1 ? "" : "s"}.
          {counts.blocked > 0 && (
            <>
              {" "}
              <span className="text-red-600">
                {counts.blocked} blocked
              </span>
              .
            </>
          )}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9D8C8] bg-[#F8F7F0]/60 px-6 py-16 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#EAEDE5]">
            <Users className="size-6 text-[#526B5A]" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#344B3D]">
            No registered users yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#777A6D]">
            When people create an account, they will appear here.
          </p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9D8C8] bg-[#F8F7F0]/60 px-6 py-16 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#EAEDE5]">
            <Search className="size-6 text-[#526B5A]" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#344B3D]">
            No matching users
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#777A6D]">
            Try a different name or email, or clear the filters to see all
            users.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            className="mt-5 h-10 rounded-lg border-[#E5E2D5] px-4 text-[#344B3D] hover:bg-white"
          >
            <X className="size-3.5" />
            Clear filters
          </Button>
        </div>
      ) : (
        // One-column list: each card spans the full width so the user's
        // identity, facts, and actions stay easy to scan on every screen size.
        <div className="flex flex-col gap-3">
          {filteredItems.map((user) => {
            const userId = getUserId(user);
            const role = normalizeRole(user.role);
            const blocked = isUserBlocked(user);
            const isAdmin = role === "admin";

            return (
              <article
                key={userId || getDisplayName(user)}
                className="group relative overflow-hidden rounded-2xl border border-[#E5E2D5] bg-white shadow-sm transition-all duration-200 hover:border-[#C7CEBF] hover:shadow-md"
              >
                {/* Thin color strip: role color, or red when blocked. */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-1.5 ${
                    blocked ? "bg-red-300" : ROLE_ACCENTS[role]
                  }`}
                />

                <div className="flex flex-col gap-4 p-4 pl-6 sm:p-5 sm:pl-7 lg:flex-row lg:items-center lg:gap-6">
                  {/* Identity: avatar, name, email, and badges */}
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <div className="relative shrink-0">
                      <UserAvatar user={user} />
                      <span
                        title={blocked ? "Blocked" : "Active"}
                        className={`absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-white ${
                          blocked ? "bg-red-400" : "bg-emerald-500"
                        }`}
                      />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-[#344B3D]">
                        {getDisplayName(user)}
                      </h3>

                      <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-[#777A6D]">
                        <Mail className="size-3.5 shrink-0 text-[#526B5A]" />
                        <span className="truncate">{user.email || "—"}</span>
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <RoleBadge role={user.role} />
                        <StatusBadge blocked={blocked} />
                      </div>
                    </div>
                  </div>

                  {/* Quick facts in a soft panel, kept apart from the actions */}
                  <div className="grid shrink-0 grid-cols-2 gap-4 rounded-xl border border-[#F0EFE9] bg-[#F8F7F0]/70 px-4 py-2.5 text-xs sm:flex sm:items-center sm:gap-6">
                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-[#A6AC9E]">
                        Joined
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 font-medium text-[#344B3D]">
                        <CalendarDays className="size-3.5 text-[#526B5A]" />
                        {formatDate(user.createdAt)}
                      </p>
                    </div>

                    <span className="hidden h-8 w-px bg-[#E5E2D5] sm:block" />

                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-[#A6AC9E]">
                        Plan
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 font-medium capitalize text-[#344B3D]">
                        <BadgeCheck className="size-3.5 text-[#526B5A]" />
                        {formatPlan(user.subscriptionPlan)}
                      </p>
                    </div>
                  </div>

                  {/*
                   * Card actions.
                   * - "View" is always available.
                   * - Admin accounts never get a block / unblock button, they
                   *   only show "View".
                   * - Block is destructive, Unblock is a normal action.
                   */}
                  <div className="flex shrink-0 items-center gap-2 sm:justify-end lg:w-56">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setModalError("");
                        setViewing(user);
                      }}
                      className="h-10 flex-1 rounded-lg border-[#E5E2D5] text-[#344B3D] hover:bg-[#F8F7F0]"
                    >
                      <Eye className="size-3.5" />
                      View
                    </Button>

                    {!isAdmin && (
                      <Button
                        type="button"
                        variant={blocked ? "outline" : "destructive"}
                        size="sm"
                        onClick={() => {
                          setModalError("");
                          setActionTarget(user);
                        }}
                        className={`h-10 flex-1 rounded-lg ${
                          blocked
                            ? "border-[#C9D9CE] text-[#399A70] hover:bg-emerald-50"
                            : ""
                        }`}
                      >
                        {blocked ? (
                          <>
                            <UserCheck className="size-3.5" />
                            Unblock
                          </>
                        ) : (
                          <>
                            <UserX className="size-3.5" />
                            Block
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* View user details modal */}
      <Modal
        open={Boolean(viewing)}
        title="User details"
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <UserAvatar user={viewing} size="lg" />

              <div className="min-w-0">
                <h3 className="truncate text-xl font-semibold text-[#344B3D]">
                  {getDisplayName(viewing)}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-[#777A6D]">
                  <Mail className="size-4 shrink-0" />
                  {viewing.email || "—"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <RoleBadge role={viewing.role} />
              <StatusBadge blocked={isUserBlocked(viewing)} />
              {viewing.emailVerified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <BadgeCheck className="size-3" />
                  Email verified
                </span>
              )}
            </div>

            <div className="grid gap-4 rounded-xl border border-[#E5E2D5] bg-[#F8F7F0] p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#777A6D]">
                  Role
                </p>
                <p className="mt-1 text-sm font-medium capitalize text-[#344B3D]">
                  {normalizeRole(viewing.role)}
                </p>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#777A6D]">
                  Plan
                </p>
                <p className="mt-1 text-sm font-medium text-[#344B3D]">
                  {formatPlan(viewing.subscriptionPlan)}
                </p>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#777A6D]">
                  Joined
                </p>
                <p className="mt-1 text-sm font-medium text-[#344B3D]">
                  {formatDate(viewing.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#777A6D]">
                  Account status
                </p>
                <p
                  className={`mt-1 text-sm font-medium ${
                    isUserBlocked(viewing)
                      ? "text-red-600"
                      : "text-[#399A70]"
                  }`}
                >
                  {isUserBlocked(viewing) ? "Blocked" : "Active"}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-[11px] uppercase tracking-wide text-[#777A6D]">
                  User ID
                </p>
                <p className="mt-1 break-all font-mono text-xs text-[#344B3D]">
                  {getUserId(viewing) || "—"}
                </p>
              </div>
            </div>

            {/*
             * Details footer.
             * Admin users do not get a block / unblock action here either,
             * matching the card rule above.
             */}
            <div className="flex flex-col-reverse gap-2 border-t border-[#E5E2D5] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setViewing(null)}
                className="h-10 rounded-lg border-[#E5E2D5] px-4 text-[#344B3D] hover:bg-[#F8F7F0]"
              >
                Close
              </Button>

              {normalizeRole(viewing.role) !== "admin" && (
                <Button
                  type="button"
                  variant={isUserBlocked(viewing) ? "outline" : "destructive"}
                  onClick={() => {
                    // Reuse the confirmation modal so blocking from the
                    // details view has the same safety step as the card.
                    setModalError("");
                    setActionTarget(viewing);
                    setViewing(null);
                  }}
                  className={`h-10 rounded-lg px-4 ${
                    isUserBlocked(viewing)
                      ? "border-[#C9D9CE] text-[#399A70] hover:bg-emerald-50"
                      : ""
                  }`}
                >
                  {isUserBlocked(viewing) ? (
                    <>
                      <UserCheck className="size-4" />
                      Unblock user
                    </>
                  ) : (
                    <>
                      <UserX className="size-4" />
                      Block user
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Block / unblock confirmation modal */}
      <Modal
        open={Boolean(actionTarget)}
        title={
          actionTarget && isUserBlocked(actionTarget)
            ? "Unblock user"
            : "Block user"
        }
        onClose={() => {
          if (busyId) return;
          setActionTarget(null);
          setModalError("");
        }}
      >
        {actionTarget && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-[#777A6D]">
              {isUserBlocked(actionTarget) ? (
                <>
                  Unblock{" "}
                  <span className="font-semibold text-[#344B3D]">
                    &ldquo;{getDisplayName(actionTarget)}&rdquo;
                  </span>
                  ? They will be able to sign in and use the platform again.
                </>
              ) : (
                <>
                  Block{" "}
                  <span className="font-semibold text-[#344B3D]">
                    &ldquo;{getDisplayName(actionTarget)}&rdquo;
                  </span>
                  ? They will no longer be able to sign in until you unblock
                  them.
                </>
              )}
            </p>

            {modalError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {modalError}
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-[#E5E2D5] pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setActionTarget(null);
                  setModalError("");
                }}
                disabled={Boolean(busyId)}
                className="h-10 rounded-lg border-[#E5E2D5] px-4 text-[#344B3D] hover:bg-[#F8F7F0]"
              >
                Cancel
              </Button>

              <Button
                type="button"
                variant={
                  isUserBlocked(actionTarget) ? "default" : "destructive"
                }
                onClick={() => void handleToggleBlock()}
                disabled={Boolean(busyId)}
                className={`h-10 rounded-lg px-4 ${
                  isUserBlocked(actionTarget)
                    ? "bg-[#399A70] text-white hover:bg-[#2F805D]"
                    : ""
                }`}
              >
                {busyId ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Saving...
                  </>
                ) : isUserBlocked(actionTarget) ? (
                  <>
                    <UserCheck className="size-4" />
                    Unblock user
                  </>
                ) : (
                  <>
                    <UserX className="size-4" />
                    Block user
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
