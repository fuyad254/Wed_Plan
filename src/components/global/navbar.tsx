"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  Heart,
  Menu,
  User,
  Settings,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { authClient } from "@/app/lib/auth-client";
import { getDashboardPath, normalizeRole } from "@/app/lib/roles";
import toast from "react-hot-toast";

interface NavbarProps {
  onLogout?: () => void;
}

const navLinks = [
  {
    name: "Home",
    href: "/",
  },
  {
    name: "Browse Services",
    href: "/services",
  },
];

const UserInformation = (
  <>
    <Button
      render={<Link href="/sign-in" />}
      variant="ghost"
      className="font-semibold text-[#344B3D] hover:bg-[#EAEDE5] hover:text-[#526B5A]"
    >
      Sign In
    </Button>

    <Button
      render={<Link href="/sign-up" />}
      className="h-10 rounded-lg bg-[#526B5A] px-6 font-semibold text-white shadow-sm transition-all hover:bg-[#344B3D] hover:shadow-md"
    >
      Get Started
      <Sparkles className="ml-2 h-4 w-4 text-[#E8D5A7]" />
    </Button>
  </>
);

const subscribeToYear = () => () => {};
const getCurrentYear = () => new Date().getFullYear();
const getServerYear = () => null;

const Navbar = ({ onLogout }: NavbarProps) => {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const year = useSyncExternalStore<number | null>(
    subscribeToYear,
    getCurrentYear,
    getServerYear,
  );

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user ?? null;
  const role = normalizeRole(user?.role);
  const dashboardLink = getDashboardPath(user?.role);

  const initials = user?.name
    ?.split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      toast.success("You have been signed out.");
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      setMobileMenuOpen(false);
      onLogout?.();
      router.replace("/");
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E5E2D5] bg-[#F8F7F0]/95 backdrop-blur-xl">
      <div className="container mx-auto flex h-[76px] items-center justify-between px-4 lg:px-8">
        {/* Logo */}
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#526B5A] shadow-sm transition-transform duration-300 group-hover:rotate-[-8deg]">
            <Heart className="h-5 w-5 fill-white text-white" />
          </div>

          <div className="flex flex-col">
            <span className="text-[23px] font-bold leading-none tracking-tight text-[#344B3D]">
              WedPlan<span className="text-[#B89A62]">.</span>
            </span>
            <span className="mt-1 text-[9px] font-medium tracking-[2.5px] text-[#777A6D]">
              PLAN YOUR FOREVER
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <NavigationMenu className="hidden md:flex">
          <NavigationMenuList className="gap-2">
            {navLinks.map((link) => (
              <NavigationMenuItem key={link.href}>
                <NavigationMenuLink
                  render={<Link href={link.href} />}
                  className="rounded-lg px-4 py-2.5 text-[14px] font-medium text-[#515B50] transition-all duration-200 hover:bg-[#EAEDE5] hover:text-[#344B3D]"
                >
                  {link.name}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="h-9 w-9 animate-pulse rounded-full bg-[#EAEDE5]" />
          ) : !user ? (
            <>{UserInformation}</>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="flex h-12 items-center gap-2 rounded-full px-2 transition-colors hover:bg-[#EAEDE5]"
                  />
                }
              >
                <Avatar className="h-9 w-9 border border-[#D9D8C8]">
                  <AvatarImage src={user.image || ""} alt={user.name} />

                  <AvatarFallback className="bg-[#EAEDE5] font-semibold text-[#344B3D]">
                    {initials || "U"}
                  </AvatarFallback>
                </Avatar>

                <span className="max-w-[110px] truncate text-sm font-semibold text-[#344B3D]">
                  {user.name}
                </span>

                <ChevronDown className="h-4 w-4 text-[#777A6D]" />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-64 border-[#E5E2D5] bg-white p-2 shadow-lg"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-3 py-3">
                    <p className="truncate font-semibold text-[#344B3D]">
                      {user.name}
                    </p>

                    <p className="mt-1 truncate text-xs font-normal text-[#777A6D]">
                      {user.email}
                    </p>

                    <span className="mt-2 inline-block rounded-full bg-[#EAEDE5] px-2.5 py-1 text-[10px] font-semibold capitalize text-[#526B5A]">
                      {role}
                    </span>
                  </DropdownMenuLabel>

                  <DropdownMenuItem
                    render={<Link href={dashboardLink} />}
                    className="cursor-pointer rounded-md py-2.5 text-[#344B3D] focus:bg-[#EAEDE5] focus:text-[#344B3D]"
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    render={<Link href="/profile-settings" />}
                    className="cursor-pointer rounded-md py-2.5 text-[#344B3D] focus:bg-[#EAEDE5] focus:text-[#344B3D]"
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Profile Settings
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="bg-[#E5E2D5]" />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer rounded-md py-2.5 text-red-600 focus:bg-red-50 focus:text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 rounded-lg border-[#D9D8C8] bg-transparent text-[#344B3D] hover:bg-[#EAEDE5]"
                />
              }
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open navigation menu</span>
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-[300px] border-l border-[#E5E2D5] bg-[#F8F7F0] p-5 sm:w-[350px]"
            >
              <div className="mt-8 flex flex-col gap-7">
                {/* Mobile Logo */}
                <Link href="/" className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#526B5A]">
                    <Heart className="h-5 w-5 fill-white text-white" />
                  </div>

                  <div>
                    <p className="text-xl font-bold text-[#344B3D]">
                      WedPlan<span className="text-[#B89A62]">.</span>
                    </p>
                    <p className="text-[9px] tracking-[2px] text-[#777A6D]">
                      PLAN YOUR FOREVER
                    </p>
                  </div>
                </Link>

                {/* Navigation Links */}
                <div className="flex flex-col gap-2">
                  <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[2px] text-[#777A6D]">
                    Navigation
                  </p>

                  {navLinks.map((link) => (
                    <SheetClose
                      key={link.href}
                      render={<Link href={link.href} />}
                      className="rounded-lg px-4 py-3 text-sm font-medium text-[#344B3D] transition-colors hover:bg-[#EAEDE5]"
                    >
                      {link.name}
                    </SheetClose>
                  ))}
                </div>

                <div className="border-t border-[#E5E2D5]" />

                {/* Mobile Auth */}
                {isPending ? null : !user ? (
                  <div className="flex flex-col gap-3">
                    <p className="px-3 text-[10px] font-bold uppercase tracking-[2px] text-[#777A6D]">
                      Get Started
                    </p>
                    {UserInformation}
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {/* User Information */}
                    <div className="flex items-center gap-3 rounded-xl border border-[#E5E2D5] bg-white p-3">
                      <Avatar className="h-11 w-11 border border-[#D9D8C8]">
                        <AvatarImage src={user.image || ""} alt={user.name} />

                        <AvatarFallback className="bg-[#EAEDE5] font-semibold text-[#344B3D]">
                          {initials || "U"}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#344B3D]">
                          {user.name}
                        </p>

                        <p className="truncate text-xs text-[#777A6D]">
                          {user.email}
                        </p>

                        <p className="mt-1 text-[10px] font-semibold capitalize text-[#526B5A]">
                          {role}
                        </p>
                      </div>
                    </div>

                    <SheetClose
                      render={<Link href={dashboardLink} />}
                      className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-[#344B3D] hover:bg-[#EAEDE5]"
                    >
                      <LayoutDashboard className="h-5 w-5" />
                      Dashboard
                    </SheetClose>

                    <SheetClose
                      render={<Link href="/profile-settings" />}
                      className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-[#344B3D] hover:bg-[#EAEDE5]"
                    >
                      <User className="h-5 w-5" />
                      Profile Settings
                    </SheetClose>

                    <div className="border-t border-[#E5E2D5]" />

                    <Button
                      variant="outline"
                      onClick={handleLogout}
                      className="h-11 justify-start border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </Button>
                  </div>
                )}

                {/* Mobile Footer */}
                <div className="mt-auto border-t border-[#E5E2D5] pt-5">
                  <p className="text-center text-xs text-[#777A6D]">
                    Making your dream wedding happen.
                  </p>
                  <p className="mt-1 text-center text-xs font-semibold text-[#526B5A]">
                    © {year ?? ""} WedPlan
                  </p>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
