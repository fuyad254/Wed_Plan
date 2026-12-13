"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CircleCheck,
  CircleDollarSign,
  Clock,
  Eye,
  ImagePlus,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Store,
  Tag,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { IService } from "@/type/service";
// CHANGED: import the new availability action used by the toggle button.
import {
  deleteService,
  updateService,
  updateServiceAvailability,
} from "@/api/apiCall";
import toast from "react-hot-toast";

const SERVICE_CATEGORIES = [
  { value: "venue", label: "Venue" },
  { value: "photography", label: "Photography" },
  { value: "catering", label: "Catering" },
  { value: "decoration", label: "Decoration" },
  { value: "makeup", label: "Makeup Artist" },
];

export type updateDataType = {
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  image: string;
};
const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  SERVICE_CATEGORIES.map((category) => [category.value, category.label]),
);

const STATUS_STYLES: Record<string, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
};

type Feedback = {
  type: "success" | "error";
  message: string;
};

type EditFormData = {
  serviceName: string;
  category: string;
  description: string;
  price: string;
  location: string;
  image: string;
};

// Accept undefined/null to avoid runtime crashes when the API returns an unexpected shape.
const getServiceId = (service?: IService | null) =>
  service?._id ?? service?.id ?? "";

// CHANGED: read the `isAvailable` DB field, falling back to the old `available` key.
const isAvailable = (service: IService) =>
  (service.isAvailable ?? service.available) !== false;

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

const getStatusKey = (status?: string) =>
  String(status ?? "pending").toLowerCase();

function StatusBadge({ status }: { status?: string }) {
  const key = getStatusKey(status);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${
        STATUS_STYLES[key] ?? "border-[#E5E2D5] bg-[#F8F7F0] text-[#777A6D]"
      }`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status || "Pending"}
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

type EditServiceFormProps = {
  service: IService;
  onCancel: () => void;
  onUpdated: (service: IService) => void;
  onError: (message: string) => void;
};

function EditServiceForm({
  service,
  onCancel,
  onUpdated,
  onError,
}: EditServiceFormProps) {
  const serviceId = getServiceId(service);

  const [form, setForm] = useState<EditFormData>({
    serviceName: service.serviceName ?? "",
    category: service.category ?? "",
    description: service.description ?? "",
    price: String(service.price ?? ""),
    location: service.location ?? "",
    image: service.image ?? "",
  });
  const [preview, setPreview] = useState(service.image ?? "");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const updateField = <K extends keyof EditFormData>(
    field: K,
    value: EditFormData[K],
  ) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleImageChange = async (file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      toast.error("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      toast.error("Image size must be less than 5MB.");
      return;
    }

    const uploadData = new FormData();
    uploadData.append("image", file);

    setError("");
    setUploadingImage(true);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadData,
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || typeof result?.url !== "string") {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Image upload failed. Please try again.",
        );
      }

      updateField("image", result.url);
      setPreview(URL.createObjectURL(file));
      toast.success("Service image updated.");
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    
    event.preventDefault();
    setError("");

    const serviceName = form.serviceName.trim();
    const description = form.description.trim();
    const location = form.location.trim();
    const price = Number(form.price);

    const fail = (message: string) => {
      setError(message);
      toast.error(message);
    };

    if (serviceName.length < 3) {
      fail("Service name must be at least 3 characters.");
      return;
    }

    if (!form.category) {
      fail("Please choose a service category.");
      return;
    }

    if (description.length < 20) {
      fail("Please add a description of at least 20 characters.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      fail("Please enter a valid price greater than 0.");
      return;
    }

    if (location.length < 2) {
      fail("Please enter the service location.");
      return;
    }

    if (!/^https?:\/\//i.test(form.image)) {
      fail("Please upload a service image.");
      return;
    }

    if (!serviceId) {
      fail("This service cannot be updated right now.");
      return;
    }

    setSaving(true);

    const updateData = {
      serviceName,
      category: form.category,
      description,
      price,
      location,
      image: form.image,
    };

    try {
      const result = await updateService(serviceId, updateData);

      // The API may return the updated service directly or wrapped as { service }.
      // Normalize the shape so we don't read properties from undefined.
      if (!result || typeof result?.error === "string") {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Unable to update the service. Please try again.",
        );
      }

      // Notify the parent so it can show a success message, update the list and
      // refresh the server data without a full page reload.
      onUpdated({
        ...service,
        ...updateData,
      });
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Unable to update the service. Please try again.";
      // Show the error inside the form and also surface it on the page.
      setError(message);
      toast.error(message);
      onError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor={`edit-name-${serviceId}`} className="text-[#344B3D]">
            Service Name
          </Label>
          <div className="relative">
            <Tag className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#777A6D]" />
            <input
              id={`edit-name-${serviceId}`}
              type="text"
              required
              maxLength={120}
              value={form.serviceName}
              onChange={(event) =>
                updateField("serviceName", event.target.value)
              }
              className="h-11 w-full rounded-lg border border-[#E5E2D5] bg-white pl-10 pr-3 text-sm text-[#344B3D] outline-none transition-colors focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor={`edit-category-${serviceId}`}
            className="text-[#344B3D]"
          >
            Category
          </Label>
          <select
            id={`edit-category-${serviceId}`}
            required
            value={form.category}
            onChange={(event) => updateField("category", event.target.value)}
            className="h-11 w-full rounded-lg border border-[#E5E2D5] bg-white px-3 text-sm text-[#344B3D] outline-none transition-colors focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20"
          >
            <option value="" disabled>
              Select a category
            </option>
            {SERVICE_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`edit-price-${serviceId}`} className="text-[#344B3D]">
            Price
          </Label>
          <div className="relative">
            <CircleDollarSign className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#777A6D]" />
            <input
              id={`edit-price-${serviceId}`}
              type="number"
              required
              min="1"
              step="0.01"
              inputMode="decimal"
              value={form.price}
              onChange={(event) => updateField("price", event.target.value)}
              className="h-11 w-full rounded-lg border border-[#E5E2D5] bg-white pl-10 pr-3 text-sm text-[#344B3D] outline-none transition-colors focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20"
            />
          </div>
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label
            htmlFor={`edit-location-${serviceId}`}
            className="text-[#344B3D]"
          >
            Location
          </Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#777A6D]" />
            <input
              id={`edit-location-${serviceId}`}
              type="text"
              required
              maxLength={200}
              value={form.location}
              onChange={(event) => updateField("location", event.target.value)}
              className="h-11 w-full rounded-lg border border-[#E5E2D5] bg-white pl-10 pr-3 text-sm text-[#344B3D] outline-none transition-colors focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20"
            />
          </div>
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label
            htmlFor={`edit-description-${serviceId}`}
            className="text-[#344B3D]"
          >
            Description
          </Label>
          <textarea
            id={`edit-description-${serviceId}`}
            required
            rows={4}
            maxLength={2000}
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            className="w-full rounded-lg border border-[#E5E2D5] bg-white px-3 py-2.5 text-sm text-[#344B3D] outline-none transition-colors focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20"
          />
          <p className="text-[11px] text-[#777A6D]">
            Minimum 20 characters. {form.description.length}/2000
          </p>
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label className="text-[#344B3D]">Service Image</Label>
          <label
            htmlFor={`edit-image-${serviceId}`}
            className="relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-[#D9D8C8] bg-[#F8F7F0]/60 px-4 py-4 text-center transition-all hover:border-[#526B5A] hover:bg-[#EAEDE5]/50"
          >
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt="Service preview"
                className="mb-2 h-32 w-full max-w-xs rounded-lg border border-[#B89A62] object-cover"
              />
            ) : (
              <span className="mb-2 flex size-10 items-center justify-center rounded-full bg-[#EAEDE5]">
                <ImagePlus className="size-5 text-[#526B5A]" />
              </span>
            )}

            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#344B3D]">
              {uploadingImage ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <UploadCloud className="size-3.5" />
                  {preview ? "Click to replace image" : "Click to upload image"}
                </>
              )}
            </span>

            <input
              id={`edit-image-${serviceId}`}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              disabled={uploadingImage || saving}
              onChange={(event) => {
                void handleImageChange(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-[#E5E2D5] pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={saving}
          className="h-10 rounded-lg border-[#E5E2D5] px-4 text-[#344B3D] hover:bg-[#F8F7F0]"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={saving || uploadingImage}
          className="h-10 rounded-lg bg-[#526B5A] px-5 font-semibold text-white hover:bg-[#344B3D] disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
      </div>
    </form>
  );
}

type ServiceCardProps = {
  service: IService;
  busy: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  // CHANGED: real toggle handler passed down from the parent.
  onToggleAvailability: () => void;
};

function ServiceCard({
  service,
  busy,
  onView,
  onEdit,
  onDelete,
  // CHANGED: use the toggle passed from the parent instead of the old placeholder.
  onToggleAvailability,
}: ServiceCardProps) {
  const available = isAvailable(service);

  return (
    <article className="overflow-hidden rounded-2xl border border-[#E5E2D5] bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-col md:flex-row">
        <div className="relative h-52 w-full shrink-0 bg-[#EAEDE5] md:h-auto md:w-64">
          {service.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={service.image}
              alt={service.serviceName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-52 items-center justify-center">
              <Store className="size-10 text-[#A6AC9E]" />
            </div>
          )}

          <span className="absolute left-3 top-3">
            <StatusBadge status={service.status} />
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-[#344B3D]">
                {service.serviceName}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#777A6D]">
                <span className="inline-flex items-center gap-1">
                  <Tag className="size-3.5 text-[#526B5A]" />
                  {formatCategory(service.category)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5 text-[#526B5A]" />
                  {service.location}
                </span>
              </div>
            </div>

            <p className="text-lg font-semibold text-[#526B5A]">
              {formatPrice(service.price)}
            </p>
          </div>

          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#777A6D]">
            {service.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#777A6D]">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5 text-[#526B5A]" />
              Added {formatDate(service.createdAt)}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 ${
                available ? "text-[#526B5A]" : "text-[#B26B4A]"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  available ? "bg-[#526B5A]" : "bg-[#B26B4A]"
                }`}
              />
              {available ? "Available for booking" : "Currently unavailable"}
            </span>
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-[#E5E2D5] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={available}
                aria-label={`Mark ${service.serviceName} as ${
                  available ? "unavailable" : "available"
                }`}
                disabled={busy}
                onClick={onToggleAvailability}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors disabled:opacity-60 ${
                  available
                    ? "border-[#526B5A] bg-[#526B5A]"
                    : "border-[#D9D8C8] bg-[#E5E2D5]"
                }`}
              >
                <span
                  className={`ml-0.5 inline-flex size-5 items-center justify-center rounded-full bg-white shadow transition-transform ${
                    available ? "translate-x-5" : "translate-x-0"
                  }`}
                >
                  {busy && (
                    <Loader2 className="size-3 animate-spin text-[#526B5A]" />
                  )}
                </span>
              </button>

              <div>
                <p className="text-xs font-semibold text-[#344B3D]">
                  {available ? "Available" : "Unavailable"}
                </p>
                <p className="text-[11px] text-[#777A6D]">
                  Manage service availability
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onView}
                className="h-9 rounded-lg border-[#E5E2D5] px-3 text-[#344B3D] hover:bg-[#F8F7F0]"
              >
                <Eye className="size-3.5" />
                View
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onEdit}
                className="h-9 rounded-lg border-[#E5E2D5] px-3 text-[#344B3D] hover:bg-[#F8F7F0]"
              >
                <Pencil className="size-3.5" />
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={onDelete}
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
}

type VendorServicesProps = {
  services: IService[];
};

export function VendorServices({ services }: VendorServicesProps) {
  const router = useRouter();
  const [items, setItems] = useState<IService[]>(services);
  const [previousServices, setPreviousServices] = useState(services);
  const [viewing, setViewing] = useState<IService | null>(null);
  const [editing, setEditing] = useState<IService | null>(null);
  const [deleting, setDeleting] = useState<IService | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  if (services !== previousServices) {
    setPreviousServices(services);
    setItems(services);
  }

  useEffect(() => {
    if (!feedback) return;

    const timeout = setTimeout(() => setFeedback(null), 4000);

    return () => clearTimeout(timeout);
  }, [feedback]);

  const approvedCount = items.filter(
    (service) => getStatusKey(service.status) === "approved",
  ).length;
  const pendingCount = items.filter(
    (service) => getStatusKey(service.status) === "pending",
  ).length;
  const availableCount = items.filter(isAvailable).length;

  const toggleAvailability = async (service: IService) => {
    const serviceId = getServiceId(service);

    if (!serviceId) return;

    const nextAvailable = !isAvailable(service);

    setBusyId(serviceId);
    setFeedback(null);

    try {
      // CHANGED: persist the boolean `isAvailable` value through the backend API.
      await updateServiceAvailability(serviceId, nextAvailable);

      // CHANGED: keep the local list in sync once the database update succeeds.
      setItems((previous) =>
        previous.map((item) =>
          getServiceId(item) === serviceId
            ? { ...item, isAvailable: nextAvailable }
            : item,
        ),
      );
      setFeedback({
        type: "success",
        message: `"${service.serviceName}" is now ${
          nextAvailable ? "available" : "unavailable"
        }.`,
      });
      toast.success(
        `"${service.serviceName}" is now ${
          nextAvailable ? "available" : "unavailable"
        }.`,
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update availability. Please try again.";
      setFeedback({
        type: "error",
        message,
      });
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;

    const serviceId = getServiceId(deleting);

    if (!serviceId) {
      const message = "This service cannot be deleted right now.";
      setDeleteError(message);
      toast.error(message);
      return;
    }

    setDeleteBusy(true);
    setDeleteError("");

    try {
      const result = await deleteService(serviceId);

      if (!result || typeof result?.error === "string") {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Unable to delete the service. Please try again.",
        );
      }

      toast.success(`"${deleting.serviceName}" deleted successfully.`);
      router.push("/dashboard/vendor/services");
      router.refresh();
      setDeleting(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to delete the service. Please try again.";
      setDeleteError(message);
      toast.error(message);
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total services", value: items.length },
          { label: "Approved", value: approvedCount },
          { label: "Awaiting review", value: pendingCount },
          { label: "Available", value: availableCount },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#E5E2D5] bg-white px-4 py-3 shadow-sm"
          >
            <p className="text-xs text-[#777A6D]">{stat.label}</p>
            <p className="mt-0.5 text-2xl font-semibold text-[#344B3D]">
              {stat.value}
            </p>
          </div>
        ))}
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

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9D8C8] bg-[#F8F7F0]/60 px-6 py-16 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#EAEDE5]">
            <Store className="size-6 text-[#526B5A]" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#344B3D]">
            No services yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#777A6D]">
            You have not created any services. Add your first service so
            customers can discover what you offer.
          </p>
          <Link
            href="/dashboard/vendor/services/new"
            className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#526B5A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#344B3D]"
          >
            <Plus className="size-4" />
            Add Your First Service
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {items.map((service) => {
            const serviceId = getServiceId(service);

            return (
              <ServiceCard
                key={serviceId || service.serviceName}
                service={service}
                busy={busyId === serviceId}
                onView={() => setViewing(service)}
                onEdit={() => setEditing(service)}
                onDelete={() => {
                  setDeleteError("");
                  setDeleting(service);
                }}
                onToggleAvailability={() => toggleAvailability(service)}
              />
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(viewing)}
        title="Service details"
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
                  {formatCategory(viewing.category)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={viewing.status} />
                <span
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                    isAvailable(viewing)
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-[#E5E2D5] bg-[#F8F7F0] text-[#777A6D]"
                  }`}
                >
                  {isAvailable(viewing) ? "Available" : "Unavailable"}
                </span>
              </div>
            </div>

            <div className="grid gap-4 rounded-xl border border-[#E5E2D5] bg-[#F8F7F0] p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#777A6D]">
                  Price
                </p>
                <p className="mt-1 text-lg font-semibold text-[#526B5A]">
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
                  Created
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

            <div className="flex justify-end border-t border-[#E5E2D5] pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setEditing(viewing);
                  setViewing(null);
                }}
                className="h-10 rounded-lg border-[#E5E2D5] px-4 text-[#344B3D] hover:bg-[#F8F7F0]"
              >
                <Pencil className="size-4" />
                Edit Service
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editing)}
        title="Edit service"
        onClose={() => setEditing(null)}
      >
        {editing && (
          <EditServiceForm
            service={editing}
            onCancel={() => setEditing(null)}
            onError={(message) => {
              setFeedback({ type: "error", message });
            }}
            onUpdated={(updated) => {
              const updatedId = getServiceId(updated);

              setItems((previous) =>
                previous.map((item) =>
                  getServiceId(item) === updatedId ? updated : item,
                ),
              );
              setFeedback({
                type: "success",
                message: `"${updated.serviceName}" was updated successfully.`,
              });
              toast.success(`"${updated.serviceName}" updated successfully.`);
              setEditing(null);
              router.refresh();
            }}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(deleting)}
        title="Delete service"
        onClose={() => {
          if (deleteBusy) return;
          setDeleting(null);
          setDeleteError("");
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

            {deleteError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {deleteError}
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-[#E5E2D5] pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDeleting(null);
                  setDeleteError("");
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
