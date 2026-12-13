"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";

import {
  Camera,
  CircleCheck,
  CircleAlert,
  ImagePlus,
  Loader2,
  Mail,
  Trash2,
  UserRound,
  MapPin,
  Phone,
  FileText,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_BIO_LENGTH = 250;

type ProfileUser = {
  name: string;
  email: string;
  image: string;
  location?: string | null;
  phone?: string | null;
  bio?: string | null;
};

type SavedProfile = {
  name: string;
  email: string;
  image: string;
  location: string;
  phone: string;
  bio: string;
};

type Feedback = {
  type: "success" | "error";
  message: string;
};

type ProfileSettingsFormProps = {
  user: ProfileUser;
};

const getInitials = (value: string) => {
  const parts = value.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "U";

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

export function ProfileSettingsForm({ user }: ProfileSettingsFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile states
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [image, setImage] = useState(user.image || "");
  const [preview, setPreview] = useState(user.image || "");

  // New fields
  const [location, setLocation] = useState(user.location || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [bio, setBio] = useState(user.bio || "");

  // Saved profile snapshot
  const [saved, setSaved] = useState<SavedProfile>({
    name: user.name,
    email: user.email,
    image: user.image || "",
    location: user.location || "",
    phone: user.phone || "",
    bio: user.bio || "",
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  // Detect changes
  const hasChanges =
    name.trim() !== saved.name.trim() ||
    image !== saved.image ||
    location.trim() !== saved.location.trim() ||
    phone.trim() !== saved.phone.trim() ||
    bio.trim() !== saved.bio.trim();

  const busy = saving || uploading;

  // Image upload
  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setFeedback({
        type: "error",
        message: "Please select a PNG, JPG or WEBP image.",
      });
      toast.error("Please select a PNG, JPG or WEBP image.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setFeedback({
        type: "error",
        message: "Image size must be less than 5MB.",
      });
      toast.error("Image size must be less than 5MB.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const previousPreview = preview;

    setPreview(objectUrl);
    setUploading(true);
    setFeedback(null);

    try {
      const body = new FormData();
      body.append("image", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body,
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || typeof result?.url !== "string") {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Image upload failed. Please try again.",
        );
      }

      setImage(result.url);
      setPreview(result.url);

      setFeedback({
        type: "success",
        message: "Photo uploaded. Save changes to apply it to your profile.",
      });
      toast.success("Photo uploaded. Save changes to apply it.");
    } catch (error) {
      setPreview(previousPreview);

      const message =
        error instanceof Error
          ? error.message
          : "Image upload failed. Please try again.";

      setFeedback({
        type: "error",
        message,
      });
      toast.error(message);
    } finally {
      URL.revokeObjectURL(objectUrl);
      setUploading(false);
    }
  };

  // Remove image
  const handleRemoveImage = () => {
    setImage("");
    setPreview("");

    setFeedback({
      type: "success",
      message: "Photo removed. Save changes to update your profile.",
    });
    toast.success("Photo removed. Save changes to update your profile.");
  };

  // Reset profile
  const handleReset = () => {
    setName(saved.name);
    setEmail(saved.email);
    setImage(saved.image);
    setPreview(saved.image);

    setLocation(saved.location);
    setPhone(saved.phone);
    setBio(saved.bio);

    setFeedback(null);
    toast("Changes reset to the last saved profile.");
  };

  // Save profile to MongoDB through Better Auth
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedLocation = location.trim();
    const trimmedPhone = phone.trim();
    const trimmedBio = bio.trim();

    if (trimmedName.length < 2) {
      const message = "Please enter at least 2 characters for your name.";
      setFeedback({ type: "error", message });
      toast.error(message);
      return;
    }

    if (trimmedLocation.length > 100) {
      const message = "Location cannot exceed 100 characters.";
      setFeedback({ type: "error", message });
      toast.error(message);
      return;
    }

    if (trimmedPhone.length > 20) {
      const message = "Phone number cannot exceed 20 characters.";
      setFeedback({ type: "error", message });
      toast.error(message);
      return;
    }

    if (trimmedBio.length > MAX_BIO_LENGTH) {
      const message = "Bio cannot exceed 250 characters.";
      setFeedback({ type: "error", message });
      toast.error(message);
      return;
    }

    const profileChanged =
      trimmedName !== saved.name.trim() ||
      image !== saved.image ||
      trimmedLocation !== saved.location.trim() ||
      trimmedPhone !== saved.phone.trim() ||
      trimmedBio !== saved.bio.trim();

    if (!profileChanged) {
      setFeedback({
        type: "success",
        message: "Everything is already up to date.",
      });
      toast("Everything is already up to date.");
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const { error } = await authClient.updateUser({
        name: trimmedName,
        image: image || null,
        location: trimmedLocation,
        phone: trimmedPhone,
        bio: trimmedBio,
      });

      if (error) {
        const message =
          error.message ||
          "We could not save your profile. Please try again.";
        setFeedback({
          type: "error",
          message,
        });
        toast.error(message);
        return;
      }

      // Get updated session
      const { data } = await authClient.getSession();

      const sessionUser = data?.user;

      const nextName = sessionUser?.name?.trim() || trimmedName;
      const nextEmail = sessionUser?.email?.trim() || saved.email;
      const nextImage = sessionUser?.image ?? image;

      const nextLocation = sessionUser?.location ?? trimmedLocation;
      const nextPhone = sessionUser?.phone ?? trimmedPhone;
      const nextBio = sessionUser?.bio ?? trimmedBio;

      // Update form states
      setName(nextName);
      setEmail(nextEmail);
      setImage(nextImage);
      setPreview(nextImage);

      setLocation(nextLocation);
      setPhone(nextPhone);
      setBio(nextBio);

      // Update saved snapshot
      setSaved({
        name: nextName,
        email: nextEmail,
        image: nextImage,
        location: nextLocation,
        phone: nextPhone,
        bio: nextBio,
      });

      setFeedback({
        type: "success",
        message: "Your profile has been updated successfully.",
      });
      toast.success("Profile updated successfully.");

      router.refresh();
    } catch {
      const message =
        "Something went wrong while saving your profile. Please try again.";
      setFeedback({
        type: "error",
        message,
      });
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const initials = getInitials(name);

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Feedback */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`mb-4 flex items-start gap-2 rounded-xl border p-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          {feedback.type === "success" ? (
            <CircleCheck className="mt-0.5 size-4 shrink-0" />
          ) : (
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
          )}

          <span>{feedback.message}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#E5E2D5] bg-white shadow-sm">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Edit your profile information</caption>

          <thead className="hidden bg-[#F8F7F0] sm:table-header-group">
            <tr>
              <th
                scope="col"
                className="w-52 px-5 py-3 text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]"
              >
                Field
              </th>

              <th
                scope="col"
                className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82]"
              >
                Your information
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F0EEE6]">
            {/* Profile Photo */}
            <tr className="block px-5 py-5 sm:table-row sm:p-0">
              <th
                scope="row"
                className="block pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82] sm:table-cell sm:w-52 sm:px-5 sm:py-5 sm:align-top"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Camera className="size-3.5 text-[#526B5A]" />
                  Profile photo
                </span>
              </th>

              <td className="block sm:table-cell sm:px-5 sm:py-5">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E2D5] bg-[#EAEDE5] text-xl font-semibold text-[#526B5A]">
                    {preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={preview}
                        alt="Profile photo preview"
                        className="size-full object-cover"
                      />
                    ) : (
                      initials
                    )}

                    {uploading && (
                      <span className="absolute inset-0 flex items-center justify-center bg-white/70">
                        <Loader2 className="size-5 animate-spin text-[#526B5A]" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        disabled={busy}
                        onChange={(event) => void handleImageChange(event)}
                      />

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => fileInputRef.current?.click()}
                        className="h-10 rounded-lg border-[#E5E2D5] px-3 text-[#344B3D] hover:bg-[#F8F7F0]"
                      >
                        {uploading ? (
                          <>
                            <Loader2 className="size-3.5 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <ImagePlus className="size-3.5" />
                            Upload new photo
                          </>
                        )}
                      </Button>

                      {(image || preview) && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={handleRemoveImage}
                          className="h-10 rounded-lg px-3 text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="size-3.5" />
                          Remove
                        </Button>
                      )}
                    </div>

                    <p className="mt-2 text-xs leading-5 text-[#8A8D82]">
                      PNG, JPG or WEBP. Maximum size 5MB.
                    </p>
                  </div>
                </div>
              </td>
            </tr>

            {/* Full Name */}
            <tr className="block px-5 py-5 sm:table-row sm:p-0">
              <th
                scope="row"
                className="block pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82] sm:table-cell sm:w-52 sm:px-5 sm:py-5 sm:align-top"
              >
                <label
                  htmlFor="profile-name"
                  className="inline-flex items-center gap-1.5"
                >
                  <UserRound className="size-3.5 text-[#526B5A]" />
                  Full name
                </label>
              </th>

              <td className="block sm:table-cell sm:px-5 sm:py-5">
                <Input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  maxLength={80}
                  disabled={busy}
                  className="h-11 max-w-md border-[#E5E2D5] bg-white text-[#344B3D] focus-visible:border-[#526B5A] focus-visible:ring-[#526B5A]/20"
                />

                <p className="mt-2 text-xs leading-5 text-[#8A8D82]">
                  This name is visible to vendors and customers.
                </p>
              </td>
            </tr>

            {/* Email - Disabled */}
            <tr className="block px-5 py-5 sm:table-row sm:p-0">
              <th
                scope="row"
                className="block pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82] sm:table-cell sm:w-52 sm:px-5 sm:py-5 sm:align-top"
              >
                <label
                  htmlFor="profile-email"
                  className="inline-flex items-center gap-1.5"
                >
                  <Mail className="size-3.5 text-[#526B5A]" />
                  Email address
                </label>
              </th>

              <td className="block sm:table-cell sm:px-5 sm:py-5">
                <Input
                  id="profile-email"
                  type="email"
                  value={email}
                  readOnly
                  disabled
                  className="h-11 max-w-md cursor-not-allowed border-[#E5E2D5] bg-gray-100 text-[#777A6D] opacity-80"
                />

                <p className="mt-2 text-xs leading-5 text-[#8A8D82]">
                  Your email address cannot be changed from profile settings.
                </p>
              </td>
            </tr>

            {/* Mobile Number */}
            <tr className="block px-5 py-5 sm:table-row sm:p-0">
              <th
                scope="row"
                className="block pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82] sm:table-cell sm:w-52 sm:px-5 sm:py-5 sm:align-top"
              >
                <label
                  htmlFor="profile-phone"
                  className="inline-flex items-center gap-1.5"
                >
                  <Phone className="size-3.5 text-[#526B5A]" />
                  Mobile number
                </label>
              </th>

              <td className="block sm:table-cell sm:px-5 sm:py-5">
                <Input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+880 1XXXXXXXXX"
                  autoComplete="tel"
                  maxLength={20}
                  disabled={busy}
                  className="h-11 max-w-md border-[#E5E2D5] bg-white text-[#344B3D] focus-visible:border-[#526B5A] focus-visible:ring-[#526B5A]/20"
                />

                <p className="mt-2 text-xs leading-5 text-[#8A8D82]">
                  Add your contact number.
                </p>
              </td>
            </tr>

            {/* Location */}
            <tr className="block px-5 py-5 sm:table-row sm:p-0">
              <th
                scope="row"
                className="block pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82] sm:table-cell sm:w-52 sm:px-5 sm:py-5 sm:align-top"
              >
                <label
                  htmlFor="profile-location"
                  className="inline-flex items-center gap-1.5"
                >
                  <MapPin className="size-3.5 text-[#526B5A]" />
                  Location
                </label>
              </th>

              <td className="block sm:table-cell sm:px-5 sm:py-5">
                <Input
                  id="profile-location"
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="City, Country"
                  autoComplete="address-level2"
                  maxLength={100}
                  disabled={busy}
                  className="h-11 max-w-md border-[#E5E2D5] bg-white text-[#344B3D] focus-visible:border-[#526B5A] focus-visible:ring-[#526B5A]/20"
                />

                <p className="mt-2 text-xs leading-5 text-[#8A8D82]">
                  Enter your city or current location.
                </p>
              </td>
            </tr>

            {/* Bio */}
            <tr className="block px-5 py-5 sm:table-row sm:p-0">
              <th
                scope="row"
                className="block pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.4px] text-[#8A8D82] sm:table-cell sm:w-52 sm:px-5 sm:py-5 sm:align-top"
              >
                <label
                  htmlFor="profile-bio"
                  className="inline-flex items-center gap-1.5"
                >
                  <FileText className="size-3.5 text-[#526B5A]" />
                  About me / Bio
                </label>
              </th>

              <td className="block sm:table-cell sm:px-5 sm:py-5">
                <textarea
                  id="profile-bio"
                  value={bio}
                  onChange={(event) =>
                    setBio(event.target.value.slice(0, MAX_BIO_LENGTH))
                  }
                  placeholder="Write something about yourself..."
                  maxLength={MAX_BIO_LENGTH}
                  disabled={busy}
                  rows={4}
                  className="w-full max-w-md resize-y rounded-lg border border-[#E5E2D5] bg-white px-3 py-3 text-sm text-[#344B3D] outline-none transition placeholder:text-[#A5A79C] focus-visible:border-[#526B5A] focus-visible:ring-2 focus-visible:ring-[#526B5A]/20 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <div className="mt-2 flex max-w-md items-center justify-between">
                  <p className="text-xs leading-5 text-[#8A8D82]">
                    Tell others a little about yourself.
                  </p>

                  <p className="text-xs tabular-nums text-[#8A8D82]">
                    {bio.length}/{MAX_BIO_LENGTH}
                  </p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Footer Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-[#E5E2D5] bg-[#FCFCF9] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#777A6D]">
            {hasChanges
              ? "You have unsaved changes."
              : "All of your changes are saved."}
          </p>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={!hasChanges || busy}
              className="h-10 rounded-lg border-[#E5E2D5] px-4 text-[#344B3D] hover:bg-white"
            >
              Reset
            </Button>

            <Button
              type="submit"
              disabled={!hasChanges || busy}
              className="h-10 rounded-lg bg-[#526B5A] px-4 font-semibold text-white shadow-sm hover:bg-[#344B3D]"
            >
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
