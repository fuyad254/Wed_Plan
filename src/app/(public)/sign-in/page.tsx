
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AuthVisual from "@/components/shared/AuthVisual";
import { authClient } from "@/app/lib/auth-client";
import toast from "react-hot-toast";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  Heart,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";

export default function SignInPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.email || !formData.password) {
      setError("Please enter your email and password.");
      toast.error("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.signIn.email({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe,
      });

      if (error) {
        const message =
          error.message || "Invalid email or password. Please try again.";
        setError(message);
        toast.error(message);
        return;
      }

      const callbackUrl =
        new URLSearchParams(window.location.search).get("callbackUrl") || "/";
      toast.success("Welcome back! You are signed in.");
      router.replace(callbackUrl);
      router.refresh();
    } catch {
      const message = "Unable to sign in right now. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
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

          {/* Left Visual */}
          <AuthVisual
            title="Welcome Back!"
            description="Your wedding journey continues here. Sign in to connect with trusted vendors and manage your special day."
            image="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200&q=85"
            benefits={[
              "Access your personal dashboard",
              "Manage your wedding bookings",
              "Connect with trusted vendors",
              "Explore more wedding services",
            ]}
          />

          {/* Right Form */}
          <div className="flex flex-col justify-center px-5 py-14 sm:px-10 lg:px-12">

            {/* Heading */}
            <div className="mb-9 text-center">

              <div className="mb-4 flex justify-center lg:hidden">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#526B5A]">
                  <Heart className="h-6 w-6 fill-white text-white" />
                </div>
              </div>

              <span className="mb-2 inline-block text-xs font-semibold uppercase tracking-[3px] text-[#B89A62]">
                Welcome Back
              </span>

              <h1 className="font-serif text-3xl font-bold text-[#344B3D] sm:text-4xl">
                Sign In
              </h1>

              <p className="mt-3 text-sm text-[#777A6D]">
                Welcome back! Please sign in to your account.
              </p>

            </div>

            {/* Error / Success */}
            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                {success}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">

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
                    className="h-12 border-[#E5E2D5] pl-10 focus-visible:ring-[#526B5A]"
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
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        password: e.target.value,
                      })
                    }
                    className="h-12 border-[#E5E2D5] pl-10 pr-11 focus-visible:ring-[#526B5A]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777A6D] transition-colors hover:text-[#526B5A]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>

                </div>

              </div>

              {/* Remember Me + Forgot Password */}
              <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) =>
                      setRememberMe(checked === true)
                    }
                    className="border-[#B9C4B7] data-[state=checked]:border-[#526B5A] data-[state=checked]:bg-[#526B5A]"
                  />

                  <Label
                    htmlFor="remember"
                    className="cursor-pointer text-sm font-normal text-[#777A6D]"
                  >
                    Remember me
                  </Label>
                </div>

                <Link
                  href="/forgot-password"
                  className="text-sm font-semibold text-[#526B5A] transition-colors hover:text-[#B89A62]"
                >
                  Forgot password?
                </Link>

              </div>

              {/* Sign In Button */}
              <Button
                type="submit"
                disabled={loading}
                className="h-12 cursor-pointer w-full rounded-lg bg-[#526B5A] font-semibold text-white shadow-sm transition-all hover:bg-[#344B3D] hover:shadow-md disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>

            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-3">
              <Separator className="flex-1 bg-[#E5E2D5]" />

              <span className="text-xs text-[#777A6D]">
                or continue with
              </span>

              <Separator className="flex-1 bg-[#E5E2D5]" />
            </div>

            {/* Google Login */}
            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleLogin}
              className="h-12 cursor-pointer w-full border-[#E5E2D5] bg-white font-medium text-[#344B3D] transition-colors hover:bg-[#F8F7F0]"
            >
              <svg viewBox="0 0 48 48" className="mr-2 h-5 w-5">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" transform="translate(0 4)" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.57 5.88c4.42-4.08 7.19-10.08 7.19-17.53z" />
                <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.57 2.56 10.78z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.77l-7.57-5.88c-2.1 1.4-4.8 2.23-8.33 2.23-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>

              Continue with Google
            </Button>

            {/* Sign Up Link */}
            <p className="mt-8 text-center text-sm text-[#777A6D]">
              Don&apos;t have an account?{" "}
              <Link
                href="/sign-up"
                className="font-semibold text-[#526B5A] underline-offset-4 transition-colors hover:text-[#B89A62] hover:underline"
              >
                Create Account
              </Link>
            </p>

          </div>
        </div>
      </main>
    </div>
  );
}
