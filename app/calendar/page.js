"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import holidays from "@/data/holidays.json";

function getMonthGrid(month, year) {
  const firstDay = new Date(year, month, 1);
  const start = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < start; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function CalendarPage() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());

  const grid = useMemo(() => getMonthGrid(month, year), [month, year]);

  const holidayMap = useMemo(() => {
    const mapped = {};
    holidays.forEach((item) => {
      mapped[item.date] = item;
    });
    return mapped;
  }, []);

  const visibleHolidays = holidays.filter((item) => {
    const date = new Date(item.date);
    return date.getMonth() === month && date.getFullYear() === year;
  });

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((prev) => prev - 1);
      return;
    }
    setMonth((prev) => prev - 1);
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((prev) => prev + 1);
      return;
    }
    setMonth((prev) => prev + 1);
  };

  return (
    <AppShell title="Holiday Calendar">
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Card
          title={`${monthNames[month]} ${year}`}
          action={
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded-lg border border-slate-200 px-3 py-1 text-sm hover:bg-slate-100"
                onClick={prevMonth}
              >
                Prev
              </button>
              <button
                type="button"
                className="rounded-lg border border-slate-200 px-3 py-1 text-sm hover:bg-slate-100"
                onClick={nextMonth}
              >
                Next
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-7 gap-2 text-center text-sm">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <p key={day} className="py-2 font-semibold text-slate-500">
                {day}
              </p>
            ))}
            {grid.map((day, index) => {
              if (!day) {
                return <div key={`blank-${index}`} className="h-20 rounded-xl bg-slate-50" />;
              }

              const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const holiday = holidayMap[key];
              const isToday =
                day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

              return (
                <div
                  key={key}
                  className={`h-20 rounded-xl border p-2 text-left ${
                    holiday
                      ? "border-emerald-300 bg-emerald-50"
                      : isToday
                      ? "border-blue-300 bg-blue-50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <p className="font-semibold text-slate-700">{day}</p>
                  {holiday ? (
                    <p className="mt-1 line-clamp-2 text-xs font-medium text-emerald-700">{holiday.name}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Holiday List">
          <div className="space-y-3">
            {visibleHolidays.length ? (
              visibleHolidays.map((holiday) => (
                <div key={holiday.id} className="rounded-xl border border-slate-200 p-3">
                  <p className="font-semibold text-slate-800">{holiday.name}</p>
                  <p className="text-sm text-slate-500">{holiday.date}</p>
                  <span className="mt-2 inline-block rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                    {holiday.type}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No holidays this month.</p>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
