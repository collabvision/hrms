"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
  const links = role === "Admin" ? [...commonLinks, ...adminOnlyLinks] : commonLinks;

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-200 bg-white p-5 lg:block">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">HRMS</p>
        <h1 className="text-xl font-bold text-slate-800">PeopleOps</h1>
      </div>
      <nav className="space-y-2">
        {links.map((link) => {
          const isActive = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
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
  );
}
