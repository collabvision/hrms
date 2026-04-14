"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import attendanceData from "@/data/attendance.json";
import leavesData from "@/data/leaves.json";
import { useAuth } from "@/app/context/AuthContext";

const chartPalette = ["#2563eb", "#16a34a", "#f97316"];

function getHours(checkIn, checkOut) {
  if (!checkIn || !checkOut) return "0h 0m";
  const [inH, inM] = checkIn.split(":").map(Number);
  const [outH, outM] = checkOut.split(":").map(Number);
  const minutes = outH * 60 + outM - (inH * 60 + inM);
  const hrs = Math.max(0, Math.floor(minutes / 60));
  const mins = Math.max(0, minutes % 60);
  return `${hrs}h ${mins}m`;
}

export default function DashboardPage() {
  const { user, users } = useAuth();

  const today = new Date().toISOString().slice(0, 10);
  const todayAttendance = attendanceData.filter((item) => item.date === today);
  const pendingLeaves = leavesData.filter((item) => item.status === "Pending").length;
  const presentCount = todayAttendance.filter((item) => item.status === "Present").length;
  const absentCount = todayAttendance.filter((item) => item.status === "Absent").length;
  const halfDayCount = todayAttendance.filter((item) => item.status === "Half-day").length;

  const adminKpis = [
    { label: "Total Employees", value: users.filter((item) => item.role === "Employee").length },
    { label: "Present Today", value: presentCount },
    { label: "Absent Today", value: absentCount },
    { label: "Pending Leaves", value: pendingLeaves },
  ];

  const adminChart = [
    { name: "Present", value: presentCount },
    { name: "Absent", value: absentCount },
    { name: "Half-day", value: halfDayCount },
  ];

  const myAttendance = attendanceData.filter((item) => item.userId === user?.id);
  const recentLogs = myAttendance.slice(-4).reverse();
  const presentDays = myAttendance.filter((item) => item.status === "Present").length;
  const lateDays = myAttendance.filter((item) => item.status === "Late").length;
  const halfDays = myAttendance.filter((item) => item.status === "Half-day").length;

  return (
    <AppShell title="Dashboard">
      {user?.role === "Admin" ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {adminKpis.map((metric) => (
              <Card key={metric.label}>
                <p className="text-sm text-slate-500">{metric.label}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{metric.value}</p>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Attendance Overview">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={adminChart}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#2563eb" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card title="Attendance Split">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={adminChart} dataKey="value" nameKey="name" outerRadius={95} label>
                      {adminChart.map((entry, index) => (
                        <Cell key={entry.name} fill={chartPalette[index % chartPalette.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Present Days">
              <p className="text-3xl font-bold text-emerald-600">{presentDays}</p>
            </Card>
            <Card title="Late Days">
              <p className="text-3xl font-bold text-amber-500">{lateDays}</p>
            </Card>
            <Card title="Half-days">
              <p className="text-3xl font-bold text-orange-500">{halfDays}</p>
            </Card>
          </div>

          <Card title="Leave Balance">
            <div className="grid gap-4 sm:grid-cols-3">
              {Object.entries(user?.leaveBalance || {}).map(([key, value]) => (
                <div key={key} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">{key}</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Recent Activity">
            <div className="space-y-3">
              {recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                >
                  <p className="font-medium text-slate-700">{log.date}</p>
                  <p className="text-sm text-slate-500">
                    {log.checkIn || "--"} - {log.checkOut || "--"}
                  </p>
                  <p className="text-sm text-slate-500">{getHours(log.checkIn, log.checkOut)}</p>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                    {log.status}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
