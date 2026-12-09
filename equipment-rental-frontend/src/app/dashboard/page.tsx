"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "../../../lib/auth-client";

const DashboardIndexPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/signin");
      return;
    }

    const role = (session.user as { role?: string }).role?.toLowerCase();
    if (role === "admin") {
      router.replace("/dashboard/admin");
    } else if (role === "owner") {
      router.replace("/dashboard/owner");
    } else {
      router.replace("/dashboard/customer");
    }
  }, [isPending, session, router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
    </div>
  );
};

export default DashboardIndexPage;
