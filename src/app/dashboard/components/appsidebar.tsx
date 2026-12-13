"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck,
  CirclePlus,
  CreditCard,
  Heart,
  LayoutDashboard,
  LogOut,
  Settings,
  Store,
  Users,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { normalizeRole, type UserRole } from "@/app/lib/roles";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import toast from "react-hot-toast";

type MenuItem = {
  id: string;
  name: string;
  url: string;
  icon: LucideIcon;
};

const ManuItemByRole: Record<UserRole, MenuItem[]> = {
  vendor: [
    {
      id: "vendor-overview",
      name: "Overview",
      url: "/dashboard/vendor",
      icon: LayoutDashboard,
    },
    {
      id: "vendor-services",
      name: "My Services",
      url: "/dashboard/vendor/services",
      icon: Store,
    },
    {
      id: "vendor-add-service",
      name: "Add Service",
      url: "/dashboard/vendor/services/new",
      icon: CirclePlus,
    },
    {
      id: "vendor-bookings",
      name: "Booking Requests",
      url: "/dashboard/vendor/bookings",
      icon: CalendarCheck,
    },
    {
      id: "vendor-subscription",
      name: "Subscription",
      url: "/dashboard/vendor/subscription",
      icon: CreditCard,
    },
    {
      id: "vendor-profile-settings",
      name: "Profile Settings",
      url: "/profile-settings",
      icon: Settings,
    },
  ],
  customer: [
    {
      id: "customer-overview",
      name: "Overview",
      url: "/dashboard/customer",
      icon: LayoutDashboard,
    },
    {
      id: "customer-bookings",
      name: "My Bookings",
      url: "/dashboard/customer/bookings",
      icon: CalendarCheck,
    },
    {
      id: "customer-profile-settings",
      name: "Profile Settings",
      url: "/profile-settings",
      icon: Settings,
    },
  ],
  admin: [
    {
      id: "admin-overview",
      name: "Overview",
      url: "/dashboard/admin",
      icon: LayoutDashboard,
    },
    {
      id: "admin-users",
      name: "Manage Users",
      url: "/dashboard/admin/users",
      icon: Users,
    },
    {
      id: "admin-services",
      name: "Manage Services",
      url: "/dashboard/admin/services",
      icon: Wrench,
    },
    {
      id: "admin-transactions",
      name: "Transactions",
      url: "/dashboard/admin/transactions",
      icon: Wallet,
    },
  ],
};

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const user = session?.user ?? null;
  const role = normalizeRole(user?.role);

  const initials = user?.name
    ?.split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      toast.success("You have been signed out.");
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      router.replace("/");
      router.refresh();
    }
  };

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Heart className="size-4 fill-current" />
              </div>
              <div className="flex flex-col gap-0.5 leading-none">
                <span className="font-semibold">WedPlan</span>
                <span className="text-xs text-muted-foreground">
                  Plan your forever
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Dashboard</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {ManuItemByRole[role]?.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    isActive={pathname === item.url}
                    tooltip={item.name}
                    render={<Link href={item.url} />}
                  >
                    <item.icon />
                    <span>{item.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="flex items-center gap-2 rounded-md border border-sidebar-border p-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold uppercase text-sidebar-accent-foreground">
            {initials || "U"}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-sidebar-foreground">
              {user?.name ?? "Guest"}
            </p>
            <p className="truncate text-xs capitalize text-muted-foreground">
              {role}
            </p>
          </div>

          {user && (
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <LogOut className="size-4" />
            </button>
          )}
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
