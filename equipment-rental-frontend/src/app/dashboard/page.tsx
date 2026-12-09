"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "../../../lib/auth-client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const DashboardIndexPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/signin");
      return;
    }

    const redirectByRole = async () => {
      let role = (session.user as { role?: string }).role?.toLowerCase();

      if (!role && session.user.email) {
        try {
          const res = await fetch(
            `${API_BASE_URL}/api/users/profile?email=${encodeURIComponent(
              session.user.email
            )}`
          );
          if (res.ok) {
            const json = await res.json();
            role = json.data?.role?.toLowerCase();
          }
        } catch {
          // Fallback to customer dashboard
        }
      }

      if (role === "admin") {
        router.replace("/dashboard/admin");
      } else if (role === "owner") {
        router.replace("/dashboard/owner");
      } else {
        router.replace("/dashboard/customer");
      }
    };

    redirectByRole();
  }, [isPending, session, router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
    </div>
  );
};

export default DashboardIndexPage;
