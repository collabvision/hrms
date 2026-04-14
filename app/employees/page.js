"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Table from "@/components/Table";
import { useAuth } from "@/app/context/AuthContext";

const baseForm = {
  id: null,
  name: "",
  email: "",
  role: "Employee",
  department: "",
  salary: "",
};

const departments = [
  "Engineering",
  "Human Resources",
  "Operations",
  "Finance",
  "Management",
];

export default function EmployeesPage() {
  const { users, upsertUser } = useAuth();
  const [formData, setFormData] = useState(baseForm);

  const employeeRows = useMemo(
    () => users.filter((item) => item.role === "Employee" || item.role === "Admin"),
    [users]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const payload = {
      ...formData,
      id: formData.id || Date.now(),
      salary: Number(formData.salary),
      leaveBalance: formData.id
        ? users.find((item) => item.id === formData.id)?.leaveBalance || { CL: 6, SL: 8, PL: 10 }
        : { CL: 6, SL: 8, PL: 10 },
      password: formData.id
        ? users.find((item) => item.id === formData.id)?.password || "Employee@123"
        : "Employee@123",
    };

    upsertUser(payload);
    setFormData(baseForm);
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role" },
    { key: "department", label: "Department" },
    {
      key: "salary",
      label: "Salary",
      render: (row) => `INR ${Number(row.salary || 0).toLocaleString("en-IN")}`,
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <button
          type="button"
          className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
          onClick={() =>
            setFormData({
              id: row.id,
              name: row.name,
              email: row.email,
              role: row.role,
              department: row.department,
              salary: row.salary,
            })
          }
        >
          Edit
        </button>
      ),
    },
  ];

  return (
    <AppShell title="Employee Management" allowedRoles={["Admin"]}>
      <div className="space-y-6">
        <Card
          title={formData.id ? "Edit Employee" : "Add Employee"}
          subtitle="Create and maintain employee profiles."
        >
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <input
              type="text"
              required
              value={formData.name}
              placeholder="Full name"
              onChange={(event) => setFormData((prev) => ({ ...prev, name: event.target.value }))}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
            />
            <input
              type="email"
              required
              value={formData.email}
              placeholder="Email"
              onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
            />
            <select
              value={formData.role}
              onChange={(event) => setFormData((prev) => ({ ...prev, role: event.target.value }))}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="Employee">Employee</option>
              <option value="Admin">Admin</option>
            </select>
            <select
              value={formData.department}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, department: event.target.value }))
              }
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
              required
            >
              <option value="">Select Department</option>
              {departments.map((dep) => (
                <option key={dep} value={dep}>
                  {dep}
                </option>
              ))}
            </select>
            <input
              type="number"
              required
              min="0"
              value={formData.salary}
              placeholder="Monthly salary"
              onChange={(event) => setFormData((prev) => ({ ...prev, salary: event.target.value }))}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                {formData.id ? "Update" : "Add"} Employee
              </button>
              {formData.id ? (
                <button
                  type="button"
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                  onClick={() => setFormData(baseForm)}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </Card>

        <Table columns={columns} data={employeeRows} />
      </div>
    </AppShell>
  );
}
