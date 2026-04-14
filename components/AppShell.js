"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { useAuth } from "@/app/context/AuthContext";

export default function AppShell({ title, children, allowedRoles }) {
  const { user, isHydrated, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isHydrated && !user) {
      router.replace("/login");
    }
  }, [user, isHydrated, router]);

  useEffect(() => {
    if (isHydrated && user && allowedRoles?.length && !allowedRoles.includes(user.role)) {
      router.replace("/dashboard");
    }
  }, [allowedRoles, isHydrated, router, user]);

  // if (!isHydrated) {
  //   return <div className="p-10 text-slate-500">Loading HRMS workspace...</div>;
  // }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Sidebar role={user.role} />
      <div className="flex-1">
        <Navbar
          title={title}
          user={user}
          onLogout={() => {
            logout();
            router.push("/login");
          }}
        />
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
