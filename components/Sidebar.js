"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const commonLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/attendance", label: "Attendance" },
  { href: "/leaves", label: "Leave Management" },
  { href: "/payroll", label: "Payroll" },
  { href: "/calendar", label: "Holiday Calendar" },
];

const adminOnlyLinks = [{ href: "/employees", label: "Employee Management" }];

export default function Sidebar({ role }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links =
    role === "Admin" ? [...commonLinks, ...adminOnlyLinks] : commonLinks;

  return (
    <>
      {/* 🔹 Mobile Top Bar */}
      <div className="flex items-center justify-between border-b p-4 lg:hidden">
        <h1 className="text-lg font-bold">PeopleOps</h1>
        <button
          onClick={() => setOpen(true)}
          className="text-slate-700"
        >
          ☰
        </button>
      </div>

      {/* 🔹 Overlay */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* 🔹 Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-white p-5 border-r transform transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full"} 
        lg:translate-x-0 lg:static lg:block`}
      >
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
              HRMS
            </p>
            <h1 className="text-xl font-bold text-slate-800">
              PeopleOps
            </h1>
          </div>

          {/* Close button (mobile) */}
          <button
            onClick={() => setOpen(false)}
            className="lg:hidden text-xl"
          >
            ✕
          </button>
        </div>

        {/* Links */}
        <nav className="space-y-2">
          {links.map((link) => {
            const isActive = pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)} // close on click (mobile)
                className={`block rounded-xl px-3 py-2 text-sm transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}