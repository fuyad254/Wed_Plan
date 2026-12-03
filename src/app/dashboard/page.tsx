"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { getDashboardPath } from "@/app/lib/roles";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    router.replace(getDashboardPath(session?.user?.role));
  }, [isPending, router, session?.user?.role]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="size-5 animate-spin" />
      <span>Taking you to your dashboard…</span>
    </div>
  );
}
