"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CircleCheck,
  CircleDollarSign,
  CircleX,
  Clock,
  Eye,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  Store,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { IService } from "@/type/service";
import {
  deleteServiceAsAdmin,
  updateServiceActiveStatusAsAdmin,
  updateServiceStatusAsAdmin,
} from "@/api/apiCall";
import toast from "react-hot-toast";

type ServiceStatus = "pending" | "approved" | "rejected";

const SERVICE_CATEGORIES = [
  { value: "venue", label: "Venue" },
  { value: "photography", label: "Photography" },
  { value: "catering", label: "Catering" },
  { value: "decoration", label: "Decoration" },
  { value: "makeup", label: "Makeup Artist" },
];

const STATUS_OPTIONS: { value: ServiceStatus; label: string }[] = [
  { value: "pending", label: "Pending review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  SERVICE_CATEGORIES.map((category) => [category.value, category.label]),
);

const STATUS_STYLES: Record<ServiceStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
};

type Feedback = {
  type: "success" | "error";
  message: string;
};

// Accept undefined/null to avoid runtime crashes when the API returns an
// unexpected shape.
const getServiceId = (service?: IService | null) =>
  service?._id ?? service?.id ?? "";

const normalizeStatus = (status?: string): ServiceStatus => {
  const key = String(status ?? "").toLowerCase();

  if (key === "approved" || key === "rejected") return key;

  return "pending";
};

const formatCategory = (category: string) =>
  CATEGORY_LABELS[category] ?? category;

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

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

const getVendorLabel = (service: IService) =>
  service.vendorName ||
  service.vendorEmail ||
  service.vendorId ||
  "Unknown vendor";

const isAvailableForBooking = (service: IService) =>
  (service.isAvailable ?? service.available) !== false;

// `isActive` is the boolean loaded from the database for the on/off switch.
const isServiceActive = (service: IService) => service.isActive === true;

function StatusBadge({ status }: { status?: string }) {
  const key = normalizeStatus(status);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${STATUS_STYLES[key]}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {key === "pending" ? "Pending" : key}
    </span>
  );
}

type ActiveToggleProps = {
  active: boolean;
  busy: boolean;
  label: string;
  onChange: () => void;
};

// On/off switch for the database `isActive` boolean.
function ActiveToggle({ active, busy, label, onChange }: ActiveToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={label}
      title={label}
      disabled={busy}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors disabled:opacity-60 ${
        active
          ? "border-[#526B5A] bg-[#526B5A]"
          : "border-[#D9D8C8] bg-[#E5E2D5]"
      }`}
    >
      <span
        className={`ml-0.5 inline-flex size-5 items-center justify-center rounded-full bg-white shadow transition-transform ${
          active ? "translate-x-5" : "translate-x-0"
        }`}
      >
        {busy && <Loader2 className="size-3 animate-spin text-[#526B5A]" />}
      </span>
    </button>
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
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5E2D5] bg-white shadow-xl"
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

type AdminServicesProps = {
  services: IService[];
};

export function AdminServices({ services }: AdminServicesProps) {
  const [items, setItems] = useState<IService[]>(services);
  const [previousServices, setPreviousServices] = useState(services);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ServiceStatus>(
    "all",
  );
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [viewing, setViewing] = useState<IService | null>(null);
  const [rejecting, setRejecting] = useState<IService | null>(null);
  const [statusTarget, setStatusTarget] = useState<IService | null>(null);
  const [deleting, setDeleting] = useState<IService | null>(null);

  const [nextStatus, setNextStatus] = useState<ServiceStatus>("pending");
  const [rejectReason, setRejectReason] = useState("");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [activeBusyId, setActiveBusyId] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [modalError, setModalError] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  // Keep the local list in sync when the server sends a fresh list.
  if (services !== previousServices) {
    setPreviousServices(services);
    setItems(services);
  }

  useEffect(() => {
    if (!feedback) return;

    const timeout = setTimeout(() => setFeedback(null), 4000);

    return () => clearTimeout(timeout);
  }, [feedback]);

  const counts = useMemo(() => {
    return items.reduce(
      (accumulator, service) => {
        const key = normalizeStatus(service.status);

        accumulator.total += 1;
        accumulator[key] += 1;

        return accumulator;
      },
      { total: 0, pending: 0, approved: 0, rejected: 0 },
    );
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((service) => {
      const matchesSearch =
        !query ||
        [
          service.serviceName,
          service.vendorName,
          service.vendorEmail,
          service.vendorId,
          service.location,
          service.category,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
        );

      const matchesStatus =
        statusFilter === "all" ||
        normalizeStatus(service.status) === statusFilter;

      const matchesCategory =
        categoryFilter === "all" || service.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [items, search, statusFilter, categoryFilter]);

  const hasActiveFilters =
    search.trim() !== "" || statusFilter !== "all" || categoryFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
  };

  const updateLocalStatus = (
    serviceId: string,
    status: ServiceStatus,
    rejectionReason?: string,
  ) => {
    setItems((previous) =>
      previous.map((item) =>
        getServiceId(item) === serviceId
          ? { ...item, status, rejectionReason }
          : item,
      ),
    );

    setViewing((previous) =>
      previous && getServiceId(previous) === serviceId
        ? { ...previous, status, rejectionReason }
        : previous,
    );
  };

  const runStatusUpdate = async (
    service: IService,
    status: ServiceStatus,
    rejectionReason?: string,
  ) => {
    const serviceId = getServiceId(service);

    if (!serviceId) {
      throw new Error("This service cannot be updated right now.");
    }

    setBusyId(serviceId);

    try {
      await updateServiceStatusAsAdmin(serviceId, status, rejectionReason);
      updateLocalStatus(serviceId, status, rejectionReason);
    } finally {
      setBusyId(null);
    }
  };

  const handleApprove = async (service: IService) => {
    setFeedback(null);

    try {
      await runStatusUpdate(service, "approved");
      const message = `"${service.serviceName}" has been approved.`;
      setFeedback({
        type: "success",
        message,
      });
      toast.success(message);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to approve the service. Please try again.";
      setFeedback({
        type: "error",
        message,
      });
      toast.error(message);
    }
  };

  // Toggle the database `isActive` boolean for an approved service.
  const handleToggleActive = async (service: IService) => {
    const serviceId = getServiceId(service);

    if (!serviceId) return;

    const nextActive = !isServiceActive(service);

    setActiveBusyId(serviceId);
    setFeedback(null);

    try {
      await updateServiceActiveStatusAsAdmin(serviceId, nextActive);

      setItems((previous) =>
        previous.map((item) =>
          getServiceId(item) === serviceId
            ? { ...item, isActive: nextActive }
            : item,
        ),
      );
      setViewing((previous) =>
        previous && getServiceId(previous) === serviceId
          ? { ...previous, isActive: nextActive }
          : previous,
      );
      setFeedback({
        type: "success",
        message: `"${service.serviceName}" is now ${
          nextActive ? "active" : "inactive"
        }.`,
      });
      toast.success(
        `"${service.serviceName}" is now ${nextActive ? "active" : "inactive"}.`,
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update the service status. Please try again.";
      setFeedback({
        type: "error",
        message,
      });
      toast.error(message);
    } finally {
      setActiveBusyId(null);
    }
  };

  const openRejectModal = (service: IService) => {
    setModalError("");
    setRejectReason("");
    setRejecting(service);
  };

  const handleReject = async () => {
    if (!rejecting) return;

    setModalError("");

    try {
      const reason = rejectReason.trim();
      await runStatusUpdate(rejecting, "rejected", reason || undefined);
      const message = `"${rejecting.serviceName}" has been rejected.`;
      setFeedback({
        type: "success",
        message,
      });
      toast.success(message);
      setRejecting(null);
      setRejectReason("");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to reject the service. Please try again.";
      setModalError(message);
      toast.error(message);
    }
  };

  const handleStatusChange = async () => {
    if (!statusTarget) return;

    setModalError("");

    try {
      await runStatusUpdate(statusTarget, nextStatus);
      const message = `"${statusTarget.serviceName}" status changed to ${nextStatus}.`;
      setFeedback({
        type: "success",
        message,
      });
      toast.success(message);
      setStatusTarget(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to change the service status. Please try again.";
      setModalError(message);
      toast.error(message);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;

    const serviceId = getServiceId(deleting);

    if (!serviceId) {
      const message = "This service cannot be deleted right now.";
      setModalError(message);
      toast.error(message);
      return;
    }

    setDeleteBusy(true);
    setModalError("");

    try {
      await deleteServiceAsAdmin(serviceId);

      setItems((previous) =>
        previous.filter((item) => getServiceId(item) !== serviceId),
      );
      setViewing((previous) =>
        previous && getServiceId(previous) === serviceId ? null : previous,
      );
      const message = `"${deleting.serviceName}" was deleted.`;
      setFeedback({
        type: "success",
        message,
      });
      toast.success(message);
      setDeleting(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to delete the service. Please try again.";
      setModalError(message);
      toast.error(message);
    } finally {
      setDeleteBusy(false);
    }
  };

  const statCards = [
    {
      key: "all" as const,
      label: "Total services",
      value: counts.total,
      icon: Store,
    },
    {
      key: "pending" as const,
      label: "Pending review",
      value: counts.pending,
      icon: Clock,
    },
    {
      key: "approved" as const,
      label: "Approved",
      value: counts.approved,
      icon: ShieldCheck,
    },
    {
      key: "rejected" as const,
      label: "Rejected",
      value: counts.rejected,
      icon: CircleX,
    },
  ];

  return (
    <>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          const isActive =
            stat.key === "all"
              ? statusFilter === "all"
              : statusFilter === stat.key;

          return (
            <button
              key={stat.key}
              type="button"
              onClick={() => setStatusFilter(stat.key)}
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
            <Clock className="mt-0.5 size-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="mb-5 rounded-2xl border border-[#E5E2D5] bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#777A6D]" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by service, vendor, or location"
              aria-label="Search services"
              className="h-10 w-full rounded-lg border border-[#E5E2D5] bg-white pl-10 pr-3 text-sm text-[#344B3D] outline-none transition-colors placeholder:text-[#A6AC9E] focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "all" | ServiceStatus)
              }
              aria-label="Filter by status"
              className="h-10 w-full rounded-lg border border-[#E5E2D5] bg-white px-3 text-sm text-[#344B3D] outline-none transition-colors focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20 sm:w-44"
            >
              <option value="all">All statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter by category"
              className="h-10 w-full rounded-lg border border-[#E5E2D5] bg-white px-3 text-sm text-[#344B3D] outline-none transition-colors focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20 sm:w-44"
            >
              <option value="all">All categories</option>
              {SERVICE_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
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
          of {items.length} submitted service{items.length === 1 ? "" : "s"}.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9D8C8] bg-[#F8F7F0]/60 px-6 py-16 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#EAEDE5]">
            <Store className="size-6 text-[#526B5A]" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#344B3D]">
            No services submitted yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#777A6D]">
            When vendors submit services, they will appear here for review.
          </p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9D8C8] bg-[#F8F7F0]/60 px-6 py-16 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#EAEDE5]">
            <Search className="size-6 text-[#526B5A]" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#344B3D]">
            No matching services
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#777A6D]">
            Try a different search term or clear the filters to see all
            submitted services.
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
        // CHANGED: Services are now rendered as responsive cards instead of table
        // rows. Each card keeps the details, vendor info, and actions together so
        // the page stays readable and easy to scan on every screen size.
        <div className="flex flex-col gap-4">
          {filteredItems.map((service) => {
            const serviceId = getServiceId(service);
            const status = normalizeStatus(service.status);
            const busy = busyId === serviceId;
            const active = isServiceActive(service);
            const activeBusy = activeBusyId === serviceId;

            return (
              <article
                key={serviceId || `${service.serviceName}-${service.createdAt}`}
                className="group overflow-hidden rounded-2xl border border-[#E5E2D5] bg-white shadow-sm transition-all duration-200 hover:border-[#C7CEBF] hover:shadow-md"
              >
                <div className="flex flex-col lg:flex-row">
                  {/* CHANGED: Fixed thumbnail frame keeps every card visually aligned. */}
                  <div className="relative h-44 w-full shrink-0 overflow-hidden bg-[#EAEDE5] lg:h-auto lg:w-52">
                    {service.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={service.image}
                        alt={service.serviceName}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full min-h-44 items-center justify-center">
                        <Store className="size-8 text-[#A6AC9E]" />
                      </div>
                    )}

                    {/* Status is visible at a glance before reading the details. */}
                    <span className="absolute left-3 top-3">
                      <StatusBadge status={service.status} />
                    </span>
                  </div>

                  {/* CHANGED: Details follow a clear hierarchy: name + price,
                      meta row, vendor panel, description, then actions. */}
                  <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-[#344B3D] sm:text-lg">
                          {service.serviceName}
                        </h3>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#777A6D]">
                          <span className="inline-flex items-center gap-1">
                            <Tag className="size-3.5 text-[#526B5A]" />
                            {formatCategory(service.category)}
                          </span>

                          <span className="inline-flex min-w-0 items-center gap-1">
                            <MapPin className="size-3.5 shrink-0 text-[#526B5A]" />
                            <span className="truncate">{service.location}</span>
                          </span>

                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="size-3.5 text-[#526B5A]" />
                            {formatDate(service.createdAt)}
                          </span>
                        </div>
                      </div>

                      <p className="shrink-0 text-lg font-semibold text-[#526B5A]">
                        {formatPrice(service.price)}
                      </p>
                    </div>

                    {/* CHANGED: Vendor info sits in its own subtle panel so it is
                        easy to find without cluttering the main details. */}
                    <div className="mt-3 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-lg border border-[#F0EFE9] bg-[#F8F7F0]/70 px-3 py-2 text-xs">
                      <span className="font-semibold text-[#344B3D]">
                        Vendor:
                      </span>

                      <span className="font-medium text-[#526B5A]">
                        {service.vendorName || "Unknown vendor"}
                      </span>

                      {service.vendorEmail && (
                        <span className="truncate text-[#85877C]">
                          · {service.vendorEmail}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#777A6D]">
                      {service.description}
                    </p>

                    {/* CHANGED: Actions live in a footer so they are easy to find
                        and never compete with the service details. */}
                    <div className="mt-4 flex flex-col gap-3 border-t border-[#F0EFE9] pt-3 sm:flex-row sm:items-center sm:justify-between">
                      {status === "approved" ? (
                        <div className="flex items-center gap-2.5">
                          <ActiveToggle
                            active={active}
                            busy={activeBusy}
                            label={`Mark ${service.serviceName} as ${
                              active ? "inactive" : "active"
                            }`}
                            onChange={() => void handleToggleActive(service)}
                          />

                          <div className="leading-tight">
                            <p
                              className={`text-xs font-semibold ${
                                active ? "text-[#526B5A]" : "text-[#B26B4A]"
                              }`}
                            >
                              {active ? "Active" : "Inactive"}
                            </p>
                            <p className="text-[11px] text-[#777A6D]">
                              {active
                                ? "Visible to customers"
                                : "Hidden from customers"}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="inline-flex items-center gap-1.5 text-xs text-[#A6AC9E]">
                          <CircleCheck className="size-3.5" />
                          Approve this service to make it active.
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        {/* CHANGED: Review restores access to the details modal. */}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setViewing(service)}
                          className="h-9 rounded-lg border-[#E5E2D5] px-3 text-[#344B3D] hover:bg-[#F8F7F0]"
                        >
                          <Eye className="size-3.5" />
                          Review
                        </Button>

                        {status !== "approved" && (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => void handleApprove(service)}
                            disabled={busy}
                            className="h-9 rounded-lg bg-[#399A70] px-3 text-white hover:bg-[#2F805D]"
                          >
                            {busy ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <CircleCheck className="size-3.5" />
                            )}
                            Approve
                          </Button>
                        )}

                        {status !== "rejected" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openRejectModal(service)}
                            disabled={busy}
                            className="h-9 rounded-lg border-[#E8D9D9] px-3 text-[#B26B6B] hover:bg-red-50"
                          >
                            <CircleX className="size-3.5" />
                            Reject
                          </Button>
                        )}

                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            setModalError("");
                            setDeleting(service);
                          }}
                          disabled={busy}
                          className="h-9 rounded-lg px-3"
                        >
                          <Trash2 className="size-3.5" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Review / details modal */}
      <Modal
        open={Boolean(viewing)}
        title="Review service"
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div className="space-y-5">
            {viewing.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={viewing.image}
                alt={viewing.serviceName}
                className="h-56 w-full rounded-xl object-cover"
              />
            )}

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold text-[#344B3D]">
                  {viewing.serviceName}
                </h3>
                <p className="mt-1 text-sm text-[#777A6D]">
                  {formatCategory(viewing.category)} · {getVendorLabel(viewing)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={viewing.status} />
                <span
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                    isAvailableForBooking(viewing)
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-[#E5E2D5] bg-[#F8F7F0] text-[#777A6D]"
                  }`}
                >
                  {isAvailableForBooking(viewing) ? "Available" : "Unavailable"}
                </span>
              </div>
            </div>

            <div className="grid gap-4 rounded-xl border border-[#E5E2D5] bg-[#F8F7F0] p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#777A6D]">
                  Price
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-lg font-semibold text-[#526B5A]">
                  <CircleDollarSign className="size-4" />
                  {formatPrice(viewing.price)}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#777A6D]">
                  Location
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[#344B3D]">
                  <MapPin className="size-4 text-[#526B5A]" />
                  {viewing.location}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#777A6D]">
                  Submitted
                </p>
                <p className="mt-1 text-sm font-medium text-[#344B3D]">
                  {formatDate(viewing.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#777A6D]">
                  Last updated
                </p>
                <p className="mt-1 text-sm font-medium text-[#344B3D]">
                  {formatDate(viewing.updatedAt ?? viewing.createdAt)}
                </p>
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-wide text-[#777A6D]">
                Description
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#344B3D]">
                {viewing.description}
              </p>
            </div>

            {viewing.rejectionReason && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                <p className="text-[11px] font-semibold uppercase tracking-wide">
                  Rejection reason
                </p>
                <p className="mt-1">{viewing.rejectionReason}</p>
              </div>
            )}

            {normalizeStatus(viewing.status) === "approved" && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E2D5] bg-white px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-[#344B3D]">
                    Active listing
                  </p>
                  <p className="text-xs text-[#777A6D]">
                    Turn this approved service on or off for customers.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <ActiveToggle
                    active={isServiceActive(viewing)}
                    busy={activeBusyId === getServiceId(viewing)}
                    label={`Mark ${viewing.serviceName} as ${
                      isServiceActive(viewing) ? "inactive" : "active"
                    }`}
                    onChange={() => void handleToggleActive(viewing)}
                  />
                  <span
                    className={`text-xs font-semibold ${
                      isServiceActive(viewing)
                        ? "text-[#526B5A]"
                        : "text-[#B26B4A]"
                    }`}
                  >
                    {isServiceActive(viewing) ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-[#E5E2D5] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  setModalError("");
                  setDeleting(viewing);
                  setViewing(null);
                }}
                className="h-10 rounded-lg px-4"
              >
                <Trash2 className="size-4" />
                Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject modal */}
      <Modal
        open={Boolean(rejecting)}
        title="Reject service"
        onClose={() => {
          if (busyId) return;
          setRejecting(null);
          setModalError("");
        }}
      >
        {rejecting && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-[#777A6D]">
              Reject{" "}
              <span className="font-semibold text-[#344B3D]">
                &ldquo;{rejecting.serviceName}&rdquo;
              </span>
              ? The vendor will see that the service was not approved.
            </p>

            <div className="space-y-2">
              <Label htmlFor="reject-reason" className="text-[#344B3D]">
                Reason (optional)
              </Label>
              <textarea
                id="reject-reason"
                rows={3}
                maxLength={500}
                value={rejectReason}
                onChange={(event) => setRejectReason(event.target.value)}
                placeholder="Explain why this service is being rejected..."
                className="w-full rounded-lg border border-[#E5E2D5] bg-white px-3 py-2.5 text-sm text-[#344B3D] outline-none transition-colors placeholder:text-[#A6AC9E] focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20"
              />
            </div>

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
                  setRejecting(null);
                  setModalError("");
                }}
                disabled={Boolean(busyId)}
                className="h-10 rounded-lg border-[#E5E2D5] px-4 text-[#344B3D] hover:bg-[#F8F7F0]"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => void handleReject()}
                disabled={Boolean(busyId)}
                className="h-10 rounded-lg px-4"
              >
                {busyId ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  <>
                    <CircleX className="size-4" />
                    Reject Service
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Change status modal */}
      <Modal
        open={Boolean(statusTarget)}
        title="Change service status"
        onClose={() => {
          if (busyId) return;
          setStatusTarget(null);
          setModalError("");
        }}
      >
        {statusTarget && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-[#777A6D]">
              Update the status of{" "}
              <span className="font-semibold text-[#344B3D]">
                &ldquo;{statusTarget.serviceName}&rdquo;
              </span>
              .
            </p>

            <div className="space-y-2">
              <Label htmlFor="next-status" className="text-[#344B3D]">
                New status
              </Label>
              <select
                id="next-status"
                value={nextStatus}
                onChange={(event) =>
                  setNextStatus(event.target.value as ServiceStatus)
                }
                className="h-11 w-full rounded-lg border border-[#E5E2D5] bg-white px-3 text-sm text-[#344B3D] outline-none transition-colors focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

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
                  setStatusTarget(null);
                  setModalError("");
                }}
                disabled={Boolean(busyId)}
                className="h-10 rounded-lg border-[#E5E2D5] px-4 text-[#344B3D] hover:bg-[#F8F7F0]"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => void handleStatusChange()}
                disabled={Boolean(busyId)}
                className="h-10 rounded-lg bg-[#526B5A] px-4 font-semibold text-white hover:bg-[#344B3D] disabled:opacity-60"
              >
                {busyId ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save status"
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete modal */}
      <Modal
        open={Boolean(deleting)}
        title="Delete service"
        onClose={() => {
          if (deleteBusy) return;
          setDeleting(null);
          setModalError("");
        }}
      >
        {deleting && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-[#777A6D]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#344B3D]">
                &ldquo;{deleting.serviceName}&rdquo;
              </span>
              ? This action cannot be undone.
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
                  setDeleting(null);
                  setModalError("");
                }}
                disabled={deleteBusy}
                className="h-10 rounded-lg border-[#E5E2D5] px-4 text-[#344B3D] hover:bg-[#F8F7F0]"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => void handleDelete()}
                disabled={deleteBusy}
                className="h-10 rounded-lg px-4"
              >
                {deleteBusy ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="size-4" />
                    Delete Service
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
