"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";

const demoCreds = [
  { label: "Admin Demo", email: "admin@hrms.com", password: "Admin@123" },
  { label: "Employee Demo", email: "priya@hrms.com", password: "Employee@123" },
];

export default function LoginPage() {
  const { login, user, isHydrated } = useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    if (isHydrated && user) {
      router.replace("/dashboard");
    }
  }, [isHydrated, router, user]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = login(formData.email, formData.password);

    if (!result.success) {
      setError(result.message);
      return;
    }

    setError("");
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-5">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl ring-1 ring-slate-100">
        <p className="text-xs uppercase tracking-[0.25em] text-blue-600">Welcome to HRMS</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Sign In</h1>
        <p className="mt-2 text-sm text-slate-500">
          Use static demo credentials to access role-based modules.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">Email</span>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, email: event.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="name@company.com"
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">Password</span>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, password: event.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="********"
            />
          </label>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-700"
          >
            Login
          </button>
        </form>

        <div className="mt-6 space-y-2 rounded-xl bg-slate-50 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Demo Accounts</p>
          {demoCreds.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setFormData({ email: item.email, password: item.password })}
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 transition hover:border-blue-300 hover:text-blue-600"
            >
              <span>{item.label}</span>
              <span className="text-xs">{item.email}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
