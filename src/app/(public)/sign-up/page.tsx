"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthVisual from "@/components/shared/AuthVisual";

import {
  Heart,
  UserRound,
  Store,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  UploadCloud,
  ArrowRight,
  Loader2,
  ImagePlus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import { authClient } from "@/app/lib/auth-client";
import toast from "react-hot-toast";

type UserRole = "customer" | "vendor";

export default function SignUpPage() {
  const router = useRouter();

  const [role, setRole] = useState<UserRole>("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImageUrl, setProfileImageUrl] = useState("");
  const [preview, setPreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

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

    const formData = new FormData();
    formData.append("image", file);

    setError("");
    setUploadingImage(true);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json().catch(() => null);
      

      if (!response.ok) {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Image upload failed. Please try again.",
        );
      }

      setProfileImage(file);
      setProfileImageUrl(result.url);
      setPreview(URL.createObjectURL(file));
      toast.success("Profile photo uploaded.");
    } catch (error) {
      setProfileImage(null);
      setProfileImageUrl("");
      setPreview("");
      const message =
        error instanceof Error
          ? error.message
          : "Image upload failed. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setUploadingImage(false);
    }
  };

  const validateForm = () => {
    if (formData.name.trim().length < 2) {
      return "Please enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      return "Please enter a valid email address.";
    }

    if (
      formData.password.length < 6 ||
      !/[A-Z]/.test(formData.password) ||
      !/[a-z]/.test(formData.password)
    ) {
      return "Password must contain at least 6 characters, one uppercase and one lowercase letter.";
    }

    if (formData.password !== formData.confirmPassword) {
      return "Passwords do not match.";
    }

    return "";
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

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
      const { error } = await authClient.signUp.email({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role,
        image: profileImageUrl || undefined,
      });

      if (error) {
        const message =
          error.message || "Unable to create your account. Please try again.";
        setError(message);
        toast.error(message);
        return;
      }

      toast.success("Account created successfully. Welcome to WedPlan!");
      router.replace("/");
      router.refresh();
    } catch {
      const message = "Something went wrong. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };
  

  const handleGoogleSignup = async () => {
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
      });

      if (error) {
        toast.error(error.message || "Unable to continue with Google.");
      }
    } catch {
      toast.error("Unable to continue with Google. Please try again.");
    }
  };

  
  return (

    <div className="min-h-screen bg-[#F8F7F0]">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-[#E5E2D5] bg-white shadow-xl lg:grid-cols-2">
          {/* Left Visual Section */}
          <AuthVisual
            title="Begin Your Wedding Journey"
            description="Create your account and turn your dream wedding into reality. Find trusted professionals and plan every beautiful moment."
            image="https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=85"
            benefits={[
              "Discover amazing wedding vendors",
              "Book wedding services easily",
              "Manage all your wedding plans",
              "Make your special day unforgettable",
            ]}
          />

          {/* Right Form Section */}
          <div className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-12">
            <div className="mb-7 text-center">
              <div className="mb-4 flex justify-center lg:hidden">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#526B5A]">
                  <Heart className="h-6 w-6 fill-white text-white" />
                </div>
              </div>

              <span className="mb-2 inline-block text-xs font-semibold uppercase tracking-[3px] text-[#B89A62]">
                Start Your Journey
              </span>

              <h1 className="font-serif text-3xl font-bold text-[#344B3D] sm:text-4xl">
                Create Your Account
              </h1>

              <p className="mt-3 text-sm text-[#777A6D]">
                Join WedPlan and start planning your dream wedding.
              </p>
            </div>

            {/* Role Selection */}
            <div className="mb-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("customer")}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                  role === "customer"
                    ? "border-[#526B5A] bg-[#EAEDE5] ring-1 ring-[#526B5A]"
                    : "border-[#E5E2D5] hover:border-[#B89A62]"
                }`}
              >
                <UserRound className="h-6 w-6 text-[#526B5A]" />

                <div>
                  <p className="text-sm font-semibold text-[#344B3D]">
                    Customer
                  </p>
                  <p className="text-[10px] text-[#777A6D]">
                    Find & book services
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("vendor")}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                  role === "vendor"
                    ? "border-[#526B5A] bg-[#EAEDE5] ring-1 ring-[#526B5A]"
                    : "border-[#E5E2D5] hover:border-[#B89A62]"
                }`}
              >
                <Store className="h-6 w-6 text-[#526B5A]" />

                <div>
                  <p className="text-sm font-semibold text-[#344B3D]">Vendor</p>
                  <p className="text-[10px] text-[#777A6D]">
                    Offer your services
                  </p>
                </div>
              </button>
            </div>

            {/* Error / Success */}
            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                {success}
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[#344B3D]">
                  Full Name <span className="text-red-500">*</span>
                </Label>

                <div className="relative">
                  <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777A6D]" />

                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    required
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        name: e.target.value,
                      })
                    }
                    className="h-11 border-[#E5E2D5] pl-10 focus-visible:ring-[#526B5A]"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[#344B3D]">
                  Email Address <span className="text-red-500">*</span>
                </Label>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777A6D]" />

                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email address"
                    required
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        email: e.target.value,
                      })
                    }
                    className="h-11 border-[#E5E2D5] pl-10 focus-visible:ring-[#526B5A]"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[#344B3D]">
                  Password <span className="text-red-500">*</span>
                </Label>

                <div className="relative">
                  <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777A6D]" />

                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    required
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        password: e.target.value,
                      })
                    }
                    className="h-11 border-[#E5E2D5] pl-10 pr-11 focus-visible:ring-[#526B5A]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777A6D] hover:text-[#526B5A]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <p className="text-[11px] text-[#777A6D]">
                  Minimum 6 characters, one uppercase and one lowercase letter.
                </p>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-[#344B3D]">
                  Confirm Password <span className="text-red-500">*</span>
                </Label>

                <div className="relative">
                  <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777A6D]" />

                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    required
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="h-11 border-[#E5E2D5] pl-10 pr-11 focus-visible:ring-[#526B5A]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777A6D] hover:text-[#526B5A]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Profile Image */}
              <div className="space-y-2">
                <Label className="text-[#344B3D]">
                  Profile Image{" "}
                  <span className="text-[#777A6D]">(Optional)</span>
                </Label>

                <label
                  htmlFor="profileImage"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D9D8C8] bg-[#F8F7F0]/60 px-4 py-5 transition-all hover:border-[#526B5A] hover:bg-[#EAEDE5]/50"
                >
                  {preview ? (
                    <Image
                      width={20}
                      height={20}
                      src={preview}
                      alt="Profile preview"
                      className="mb-2 h-16 w-16 rounded-full border-2 border-[#B89A62] object-cover"
                    />
                  ) : (
                    <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#EAEDE5]">
                      {profileImage ? (
                        <ImagePlus className="h-5 w-5 text-[#526B5A]" />
                      ) : (
                        <UploadCloud className="h-5 w-5 text-[#526B5A]" />
                      )}
                    </div>
                  )}

                  <span className="text-sm font-medium text-[#344B3D]">
                    {uploadingImage
                      ? "Uploading image..."
                      : profileImage
                        ? profileImage.name
                        : "Click to upload your image"}
                  </span>

                  <span className="mt-1 text-[11px] text-[#777A6D]">
                    PNG, JPG or JPEG (Max 5MB)
                  </span>

                  <input
                    id="profileImage"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    disabled={uploadingImage}
                    onChange={(e) => handleImageChange(e.target.files?.[0])}
                  />
                </label>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading}
                className="h-12 w-full cursor-pointer rounded-lg bg-[#526B5A] font-semibold text-white shadow-sm transition-all hover:bg-[#344B3D] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <Separator className="flex-1 bg-[#E5E2D5]" />
              <span className="text-xs text-[#777A6D]">or continue with</span>
              <Separator className="flex-1 bg-[#E5E2D5]" />
            </div>

            {/* Google Login */}
            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleSignup}
              className="h-11 cursor-pointer w-full border-[#E5E2D5] bg-white font-medium text-[#344B3D] hover:bg-[#F8F7F0]"
            >
              <svg viewBox="0 0 48 48" className="mr-2 h-5 w-5">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  transform="translate(0 4)"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.57 5.88c4.42-4.08 7.19-10.08 7.19-17.53z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.57 2.56 10.78z"
                  transform="translate(0 0)"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.9-5.77l-7.57-5.88c-2.1 1.4-4.8 2.23-8.33 2.23-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
              Continue with Google
            </Button>

            {/* Sign In Link */}
            <p className="mt-7 text-center text-sm text-[#777A6D]">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="font-semibold text-[#526B5A] underline-offset-4 hover:text-[#B89A62] hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
