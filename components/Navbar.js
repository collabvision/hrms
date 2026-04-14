"use client";

export default function Navbar({ title, user, onLogout }) {
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur">
      <div>
        <h2 className="text-xl font-semibold text-slate-800">{title}</h2>
        <p className="text-sm text-slate-500">
          Welcome, {user?.name} ({user?.role})
        </p>
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
      >
        Logout
      </button>
    </header>
  );
}
