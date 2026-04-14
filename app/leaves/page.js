"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Table from "@/components/Table";
import leavesData from "@/data/leaves.json";
import { useAuth } from "@/app/context/AuthContext";

const defaultForm = { type: "CL", fromDate: "", toDate: "", reason: "" };

export default function LeavesPage() {
  const { user, users } = useAuth();
  const [leaveForm, setLeaveForm] = useState(defaultForm);
  const [leaveRows, setLeaveRows] = useState(leavesData);

  const myLeaves = useMemo(
    () => leaveRows.filter((item) => item.userId === user?.id).slice().reverse(),
    [leaveRows, user?.id]
  );

  const rowsForAdmin = useMemo(
    () =>
      leaveRows
        .map((item) => ({
          ...item,
          employeeName: users.find((u) => u.id === item.userId)?.name || "Unknown",
        }))
        .slice()
        .reverse(),
    [leaveRows, users]
  );

  const submitLeave = (event) => {
    event.preventDefault();
    setLeaveRows((prev) => [
      ...prev,
      {
        id: Date.now(),
        userId: user.id,
        type: leaveForm.type,
        fromDate: leaveForm.fromDate,
        toDate: leaveForm.toDate,
        reason: leaveForm.reason,
        status: "Pending",
      },
    ]);
    setLeaveForm(defaultForm);
  };

  const updateRequestStatus = (id, status) => {
    setLeaveRows((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  const employeeColumns = [
    { key: "type", label: "Type" },
    { key: "fromDate", label: "From" },
    { key: "toDate", label: "To" },
    { key: "reason", label: "Reason" },
    { key: "status", label: "Status" },
  ];

  const adminColumns = [
    { key: "employeeName", label: "Employee" },
    { key: "type", label: "Type" },
    { key: "fromDate", label: "From" },
    { key: "toDate", label: "To" },
    { key: "reason", label: "Reason" },
    { key: "status", label: "Status" },
    {
      key: "actions",
      label: "Actions",
      render: (row) =>
        row.status === "Pending" ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => updateRequestStatus(row.id, "Approved")}
              className="rounded-lg bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-200"
            >
              Approve
            </button>
            <button
              type="button"
              onClick={() => updateRequestStatus(row.id, "Rejected")}
              className="rounded-lg bg-red-100 px-2 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-200"
            >
              Reject
            </button>
          </div>
        ) : (
          <span className="text-xs text-slate-500">Processed</span>
        ),
    },
  ];

  return (
    <AppShell title="Leave Management">
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {Object.entries(user?.leaveBalance || {}).map(([type, count]) => (
            <Card key={type}>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{type}</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{count}</p>
            </Card>
          ))}
        </div>

        {user?.role !== "Admin" ? (
          <>
            <Card title="Apply for Leave">
              <form onSubmit={submitLeave} className="grid gap-4 md:grid-cols-2">
                <select
                  value={leaveForm.type}
                  onChange={(event) => setLeaveForm((prev) => ({ ...prev, type: event.target.value }))}
                  className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
                >
                  <option value="CL">Casual Leave (CL)</option>
                  <option value="SL">Sick Leave (SL)</option>
                  <option value="PL">Privilege Leave (PL)</option>
                </select>
                <input
                  type="date"
                  required
                  value={leaveForm.fromDate}
                  onChange={(event) =>
                    setLeaveForm((prev) => ({ ...prev, fromDate: event.target.value }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
                />
                <input
                  type="date"
                  required
                  value={leaveForm.toDate}
                  onChange={(event) =>
                    setLeaveForm((prev) => ({ ...prev, toDate: event.target.value }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  required
                  value={leaveForm.reason}
                  onChange={(event) =>
                    setLeaveForm((prev) => ({ ...prev, reason: event.target.value }))
                  }
                  placeholder="Reason"
                  className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="w-fit rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Submit Request
                </button>
              </form>
            </Card>

            <Card title="Leave History">
              <Table columns={employeeColumns} data={myLeaves} />
            </Card>
          </>
        ) : (
          <Card title="Leave Requests">
            <Table columns={adminColumns} data={rowsForAdmin} />
          </Card>
        )}
      </div>
    </AppShell>
  );
}
