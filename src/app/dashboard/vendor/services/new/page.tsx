"use client";

import { useState, type FormEvent, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  CircleCheck,
  CircleDollarSign,
  Clock,
  ImagePlus,
  Loader2,
  MapPin,
  Tag,
  UploadCloud,
  User,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/app/lib/auth-client";
import { countAddServiceForVendor, createService } from "@/api/apiCall";
import toast from "react-hot-toast";


const SERVICE_CATEGORIES = [
  { value: "photography-videography", label: "Photography & Videography" },
  { value: "wedding-venues", label: "Wedding Venues" },
  { value: "decoration-florist", label: "Decoration & Florist" },
  { value: "catering-services", label: "Catering Services" },
  { value: "makeup-styling", label: "Makeup & Styling" },
  { value: "wedding-fashion", label: "Wedding Fashion" },
];

type ServiceFormData = {
  vendorId: string;
  createdAt: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  image: string;
  status: string;
};

const initialFormData: ServiceFormData = {
  vendorId: "",
  createdAt: "",
  serviceName: "",
  category: "",
  description: "",
  price: 0,
  location: "",
  image: "",
  status: "Pending",
};

const inputClass =
  "h-11 border-[#E5E2D5] focus-visible:ring-[#526B5A] focus-visible:border-[#526B5A]";

export default function AddServicePage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [formData, setFormData] = useState<ServiceFormData>(initialFormData);
  const [preview, setPreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const updateField = <K extends keyof ServiceFormData>(
    field: K,
    value: ServiceFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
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
    setSuccess("");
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
      toast.success("Service image uploaded.");
    } catch (uploadError) {
      updateField("image", "");
      setPreview("");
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

  const handleRemoveImage = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    updateField("image", "");
    setPreview("");
  };

  const validateForm = () => {
    if (formData.serviceName.trim().length < 3) {
      return "Service name must be at least 3 characters.";
    }

    if (!formData.category) {
      return "Please choose a service category.";
    }

    if (formData.description.trim().length < 20) {
      return "Please add a description of at least 20 characters.";
    }

    const price = Number(formData.price);

    if (!formData.price || !Number.isFinite(price) || price <= 0) {
      return "Please enter a valid price greater than 0.";
    }

    if (formData.location.trim().length < 2) {
      return "Please enter the service location.";
    }

    if (!formData.image) {
      return "Please upload a service image.";
    }

    return "";
  };



  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }

    setLoading(true);

    try {
      const countResult = await countAddServiceForVendor(
        session?.session.userId,
      );
      const checkPlan = session?.user.subscriptionPlan;

      if (countResult?.count > 3 && checkPlan === "free") {
        toast(
          "You've reached the free plan limit. Upgrade your plan to add more services.",
        );
        router.push("/payment");
        return;
      }

      const Data = {
        vendorId: session?.session?.userId ?? "",
        createdAt: new Date().toISOString(),
        serviceName: formData.serviceName,
        status: formData.status,
        category: formData.category,
        description: formData.description,
        price: Number(formData.price),
        location: formData.location,
        image: formData.image,
        isActive: true,
        isAvailable: true,
        vendorName: session?.user?.name ?? "",
        vendorEmail: session?.user?.email ?? "",
      };

      const result = await createService(Data);


      // const result = await response.json().catch(() => ({}));

      // CHANGED: check the HTTP status instead of `result.ok`. The route returns
      // `{ id, status }`, so `result.ok` was always undefined and the old check
      // reported a failure even when the service saved successfully.
      if (!result || typeof result?.error === "string") {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Unable to save the service. Please try again.",
        );
      }

      setSuccess(
        "Service submitted successfully. It will be visible once approved.",
      );
      toast.success(
        "Service submitted! It will be visible once approved.",
      );
      setFormData({ ...initialFormData });
      setPreview("");
      router.push("/dashboard/vendor/services");
      router.refresh();
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Unable to save the service. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#344B3D]">
          Add New Service
        </h1>
        <p className="mt-1 text-sm text-[#777A6D]">
          Share your service details. New services are reviewed before they go
          live.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E5E2D5] bg-white p-5 shadow-sm sm:p-7"
      >
        {/* Defaults from the session */}
        <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-[#E5E2D5] bg-[#F8F7F0] px-4 py-3 text-xs text-[#777A6D]">
          <span className="inline-flex items-center gap-1.5">
            <User className="size-3.5 text-[#526B5A]" />
            {session?.user?.name ?? "Vendor"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5 text-[#526B5A]" />
            Default status:{" "}
            <span className="font-semibold text-[#B89A62]">
              {formData.status}
            </span>
          </span>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <CircleCheck className="mt-0.5 size-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Service Name */}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="serviceName" className="text-[#344B3D]">
              Service Name <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#777A6D]" />
              <Input
                id="serviceName"
                type="text"
                required
                maxLength={120}
                placeholder="e.g. Lakeside Wedding Venue"
                value={formData.serviceName}
                onChange={(e) => updateField("serviceName", e.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category" className="text-[#344B3D]">
              Service Category <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <select
                id="category"
                required
                value={formData.category}
                onChange={(e) => updateField("category", e.target.value)}
                className="h-11 w-full appearance-none rounded-lg border border-[#E5E2D5] bg-white px-3 pr-9 text-sm text-[#344B3D] outline-none transition-colors focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20"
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
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#777A6D]" />
            </div>
          </div>

          {/* Price */}
          <div className="space-y-2">
            <Label htmlFor="price" className="text-[#344B3D]">
              Price <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <CircleDollarSign className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#777A6D]" />
              <Input
                id="price"
                type="number"
                required
                min="1"
                step="0.01"
                inputMode="decimal"
                placeholder="e.g. 25000"
                value={formData.price}
                onChange={(e) => updateField("price", parseFloat(e.target.value) || 0)}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="location" className="text-[#344B3D]">
              Location <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#777A6D]" />
              <Input
                id="location"
                type="text"
                required
                maxLength={200}
                placeholder="e.g. Rangpur, Bangladesh"
                value={formData.location}
                onChange={(e) => updateField("location", e.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description" className="text-[#344B3D]">
              Description <span className="text-red-500">*</span>
            </Label>
            <textarea
              id="description"
              required
              rows={5}
              maxLength={2000}
              placeholder="Describe what your service includes, what makes it special, and any details customers should know."
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
              className="w-full rounded-lg border border-[#E5E2D5] bg-white px-3 py-2.5 text-sm text-[#344B3D] outline-none transition-colors placeholder:text-[#777A6D] focus:border-[#526B5A] focus-visible:ring-3 focus-visible:ring-[#526B5A]/20"
            />
            <p className="text-[11px] text-[#777A6D]">
              Minimum 20 characters. {formData.description.length}/2000
            </p>
          </div>

          {/* Service Image */}
          <div className="space-y-2 sm:col-span-2">
            <Label className="text-[#344B3D]">
              Service Image <span className="text-red-500">*</span>
            </Label>

            <label
              htmlFor="serviceImage"
              className="relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-[#D9D8C8] bg-[#F8F7F0]/60 px-4 py-6 text-center transition-all hover:border-[#526B5A] hover:bg-[#EAEDE5]/50"
            >
              {preview ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview}
                    alt="Service preview"
                    className="mb-3 h-40 w-full max-w-sm rounded-lg border border-[#B89A62] object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    aria-label="Remove image"
                    className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/90 text-[#344B3D] shadow-sm transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <X className="size-4" />
                  </button>
                </>
              ) : (
                <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#EAEDE5]">
                  {uploadingImage ? (
                    <Loader2 className="size-5 animate-spin text-[#526B5A]" />
                  ) : formData.image ? (
                    <ImagePlus className="size-5 text-[#526B5A]" />
                  ) : (
                    <UploadCloud className="size-5 text-[#526B5A]" />
                  )}
                </div>
              )}

              <span className="text-sm font-medium text-[#344B3D]">
                {uploadingImage
                  ? "Uploading image..."
                  : formData.image
                    ? "Image uploaded — click to replace"
                    : "Click to upload a service image"}
              </span>

              <span className="mt-1 text-[11px] text-[#777A6D]">
                PNG, JPG or WEBP (Max 5MB)
              </span>

              <input
                id="serviceImage"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                disabled={uploadingImage || loading}
                onChange={(e) => {
                  void handleImageChange(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#E5E2D5] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#777A6D]">
            Your service will be submitted with status{" "}
            <span className="font-semibold text-[#B89A62]">Pending</span> for
            admin review.
          </p>

          <Button
            type="submit"
            disabled={loading || uploadingImage}
            className="h-11 rounded-lg bg-[#526B5A] px-6 font-semibold text-white shadow-sm transition-all hover:bg-[#344B3D] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Submitting...
              </>
            ) : uploadingImage ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Uploading image...
              </>
            ) : (
              "Submit for Review"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
