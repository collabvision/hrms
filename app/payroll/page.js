"use client";

import { useMemo } from "react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Table from "@/components/Table";
import payrollData from "@/data/payroll.json";
import usersData from "@/data/users.json";
import { useAuth } from "@/app/context/AuthContext";

const money = (value) => `INR ${Number(value || 0).toLocaleString("en-IN")}`;

export default function PayrollPage() {
  const { user } = useAuth();

  const payrollRows = useMemo(
    () =>
      payrollData.map((item) => {
        const employee = usersData.find((person) => person.id === item.userId);
        const netPay = item.basic + item.hra + item.allowances - item.deductions;
        return {
          ...item,
          employeeName: employee?.name || "Unknown",
          netPay,
        };
      }),
    []
  );

  const rowForCurrentUser =
    user?.role === "Admin"
      ? payrollRows[0]
      : payrollRows.find((item) => item.userId === user?.id) || payrollRows[0];

  const payslipColumns = [
    { key: "employeeName", label: "Employee" },
    { key: "month", label: "Month" },
    { key: "basic", label: "Basic", render: (row) => money(row.basic) },
    { key: "hra", label: "HRA", render: (row) => money(row.hra) },
    { key: "allowances", label: "Allowances", render: (row) => money(row.allowances) },
    { key: "deductions", label: "Deductions", render: (row) => money(row.deductions) },
    { key: "netPay", label: "Net Pay", render: (row) => money(row.netPay) },
  ];

  return (
    <AppShell title="Payroll">
      <div className="space-y-6">
        <Card title="Salary Breakdown" subtitle={rowForCurrentUser?.month}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Basic</p>
              <p className="mt-2 text-xl font-bold text-slate-900">{money(rowForCurrentUser?.basic)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">HRA</p>
              <p className="mt-2 text-xl font-bold text-slate-900">{money(rowForCurrentUser?.hra)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Allowances</p>
              <p className="mt-2 text-xl font-bold text-slate-900">{money(rowForCurrentUser?.allowances)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Deductions</p>
              <p className="mt-2 text-xl font-bold text-rose-600">{money(rowForCurrentUser?.deductions)}</p>
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-blue-50 p-4 text-blue-800">
            <p className="text-sm">Net Pay</p>
            <p className="text-2xl font-bold">{money(rowForCurrentUser?.netPay)}</p>
          </div>
        </Card>

        <Card title="Payslip View (Monthly)">
          <Table
            columns={payslipColumns}
            data={user?.role === "Admin" ? payrollRows : payrollRows.filter((item) => item.userId === user?.id)}
          />
        </Card>
      </div>
    </AppShell>
  );
}
