"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Table from "@/components/Table";
import attendanceData from "@/data/attendance.json";
import { useAuth } from "@/app/context/AuthContext";

function computeDuration(checkIn, checkOut) {
  if (!checkIn || !checkOut) return "0h 0m";
  const [inH, inM] = checkIn.split(":").map(Number);
  const [outH, outM] = checkOut.split(":").map(Number);
  const mins = outH * 60 + outM - (inH * 60 + inM);
  const hrs = Math.max(0, Math.floor(mins / 60));
  const rem = Math.max(0, mins % 60);
  return `${hrs}h ${rem}m`;
}

export default function AttendancePage() {
  const { user, users } = useAuth();
  const [logs, setLogs] = useState(attendanceData);
  const [todayAction, setTodayAction] = useState({ checkIn: "", checkOut: "" });
  const [location, setLocation] = useState(null);
  const today = new Date().toISOString().slice(0, 10);
  const [specialRequestForm, setSpecialRequestForm] = useState({
    type: "Early Log Off",
    date: today,
    fromTime: "",
    toTime: "",
    reason: "",
  });
  const [specialRequests, setSpecialRequests] = useState([]);
  const employeeUsers = users.filter((item) => item.role === "Employee");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(
    employeeUsers[0]?.id ? String(employeeUsers[0].id) : ""
  );
  const [selectedMonth, setSelectedMonth] = useState(today.slice(0, 7));

  const myLogToday = logs.find((item) => item.userId === user?.id && item.date === today);
  const myLogs = logs.filter((item) => item.userId === user?.id).slice().reverse();

  const workingHours = useMemo(
    () => computeDuration(todayAction.checkIn || myLogToday?.checkIn, todayAction.checkOut || myLogToday?.checkOut),
    [myLogToday?.checkIn, myLogToday?.checkOut, todayAction.checkIn, todayAction.checkOut]
  );

  const doCheckIn = (mode = "Office") => {
    if (todayAction.checkIn || myLogToday?.checkIn) return;
    const now = new Date();
    const time = now.toTimeString().slice(0, 5);
    setTodayAction((prev) => ({ ...prev, checkIn: time }));

    if (mode === "Remote") {
      const randomLat = Number((19 + Math.random()).toFixed(4));
      const randomLng = Number((72 + Math.random()).toFixed(4));
      setLocation({ lat: randomLat, lng: randomLng });
    }
  };

  const doCheckOut = () => {
    if (!(todayAction.checkIn || myLogToday?.checkIn) || todayAction.checkOut || myLogToday?.checkOut) return;
    const now = new Date();
    const time = now.toTimeString().slice(0, 5);
    setTodayAction((prev) => ({ ...prev, checkOut: time }));

    const checkIn = todayAction.checkIn || myLogToday?.checkIn;
    const [inH, inM] = checkIn.split(":").map(Number);
    const [outH, outM] = time.split(":").map(Number);
    const diffMins = outH * 60 + outM - (inH * 60 + inM);
    let status = "Present";
    if (inH >= 10 || diffMins < 360) status = "Half-day";
    else if (inH >= 9 && inM > 30) status = "Late";

    setLogs((prev) => [
      ...prev.filter((item) => !(item.userId === user.id && item.date === today)),
      {
        id: Date.now(),
        userId: user.id,
        date: today,
        checkIn,
        checkOut: time,
        status,
        mode: location ? "Remote" : "Office",
        location: location || { lat: null, lng: null },
      },
    ]);
  };

  const columns = [
    { key: "date", label: "Date" },
    { key: "checkIn", label: "Check-in" },
    { key: "checkOut", label: "Check-out" },
    {
      key: "workingHours",
      label: "Working Hours",
      render: (row) => computeDuration(row.checkIn, row.checkOut),
    },
    { key: "status", label: "Status" },
    { key: "mode", label: "Mode" },
  ];

  const specialRequestColumns = [
    { key: "type", label: "Request Type" },
    { key: "date", label: "Date" },
    {
      key: "time",
      label: "Time Window",
      render: (row) => `${row.fromTime || "--"} - ${row.toTime || "--"}`,
    },
    { key: "reason", label: "Reason" },
    { key: "status", label: "Status" },
  ];

  const submitSpecialRequest = (event) => {
    event.preventDefault();
    setSpecialRequests((prev) => [
      {
        id: Date.now(),
        userId: user.id,
        type: specialRequestForm.type,
        date: specialRequestForm.date,
        fromTime: specialRequestForm.fromTime,
        toTime: specialRequestForm.toTime,
        reason: specialRequestForm.reason,
        status: "Pending",
      },
      ...prev,
    ]);
    setSpecialRequestForm({
      type: "Early Log Off",
      date: today,
      fromTime: "",
      toTime: "",
      reason: "",
    });
  };

  const selectedEmployee = users.find((item) => String(item.id) === selectedEmployeeId);
  const monthlyRecords = logs
    .filter(
      (item) =>
        String(item.userId) === selectedEmployeeId &&
        typeof item.date === "string" &&
        item.date.startsWith(selectedMonth)
    )
    .slice()
    .sort((a, b) => (a.date > b.date ? 1 : -1));

  const monthlySummary = {
    present: monthlyRecords.filter((item) => item.status === "Present").length,
    late: monthlyRecords.filter((item) => item.status === "Late").length,
    halfDay: monthlyRecords.filter((item) => item.status === "Half-day").length,
    absent: monthlyRecords.filter((item) => item.status === "Absent").length,
  };

  return (
    <AppShell title="Attendance">
      <div className="space-y-6">
        {user?.role === "Admin" ? (
          <>
            <Card title="Monthly Attendance Records">
              <div className="grid gap-3 md:grid-cols-3">
                <select
                  value={selectedEmployeeId}
                  onChange={(event) => setSelectedEmployeeId(event.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
                >
                  {employeeUsers.map((employee) => (
                    <option key={employee.id} value={String(employee.id)}>
                      {employee.name}
                    </option>
                  ))}
                </select>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(event) => setSelectedMonth(event.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
                />
                <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
                  Viewing: <span className="font-semibold text-slate-900">{selectedEmployee?.name || "N/A"}</span>
                </div>
              </div>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card title="Present">
                <p className="text-2xl font-bold text-emerald-600">{monthlySummary.present}</p>
              </Card>
              <Card title="Late">
                <p className="text-2xl font-bold text-amber-600">{monthlySummary.late}</p>
              </Card>
              <Card title="Half-day">
                <p className="text-2xl font-bold text-orange-600">{monthlySummary.halfDay}</p>
              </Card>
              <Card title="Absent">
                <p className="text-2xl font-bold text-rose-600">{monthlySummary.absent}</p>
              </Card>
            </div>

            <Card title="Selected Employee Attendance (Monthly)">
              <Table columns={columns} data={monthlyRecords} />
            </Card>
          </>
        ) : (
          <>
            <div className="grid gap-4 lg:grid-cols-3">
              <Card title="Office Attendance">
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => doCheckIn("Office")}
                    className="w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Check-in
                  </button>
                  <button
                    type="button"
                    onClick={doCheckOut}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Check-out
                  </button>
                </div>
              </Card>

              <Card title="Remote / Geo Attendance">
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => doCheckIn("Remote")}
                    className="w-full rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Check-in with Location
                  </button>
                  <p className="text-sm text-slate-500">
                    {location
                      ? `Lat: ${location.lat}, Lng: ${location.lng}`
                      : "No remote location captured today."}
                  </p>
                </div>
              </Card>

              <Card title="Today Summary">
                <p className="text-sm text-slate-500">Working hours</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{workingHours}</p>
                <p className="mt-3 text-sm text-slate-500">
                  Status:{" "}
                  <span className="font-semibold text-blue-600">
                    {myLogs[0]?.date === today ? myLogs[0].status : "Not marked"}
                  </span>
                </p>
              </Card>
            </div>

            <Card title="Apply: Early Log Off / Short Leave">
              <form onSubmit={submitSpecialRequest} className="grid gap-3 md:grid-cols-5">
                <select
                  value={specialRequestForm.type}
                  onChange={(event) =>
                    setSpecialRequestForm((prev) => ({ ...prev, type: event.target.value }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="Early Log Off">Early Log Off</option>
                  <option value="Short Leave">Short Leave</option>
                </select>
                <input
                  type="date"
                  required
                  value={specialRequestForm.date}
                  onChange={(event) =>
                    setSpecialRequestForm((prev) => ({ ...prev, date: event.target.value }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                <input
                  type="time"
                  required
                  value={specialRequestForm.fromTime}
                  onChange={(event) =>
                    setSpecialRequestForm((prev) => ({ ...prev, fromTime: event.target.value }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                <input
                  type="time"
                  required
                  value={specialRequestForm.toTime}
                  onChange={(event) =>
                    setSpecialRequestForm((prev) => ({ ...prev, toTime: event.target.value }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Submit
                </button>
                <input
                  type="text"
                  required
                  value={specialRequestForm.reason}
                  onChange={(event) =>
                    setSpecialRequestForm((prev) => ({ ...prev, reason: event.target.value }))
                  }
                  placeholder="Reason"
                  className="md:col-span-5 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </form>
            </Card>

            <Card title="Early Log Off / Short Leave Requests">
              <Table
                columns={specialRequestColumns}
                data={specialRequests.filter((item) => item.userId === user?.id)}
                emptyMessage="No requests submitted yet."
              />
            </Card>

            <Card title="Attendance History">
              <Table columns={columns} data={myLogs} />
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
