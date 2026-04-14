"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import usersData from "@/data/users.json";

const AuthContext = createContext(null);
const AUTH_USER_KEY = "hrms_auth_user";
const USERS_KEY = "hrms_users";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem(AUTH_USER_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [users, setUsers] = useState(() => {
    if (typeof window === "undefined") return usersData;
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : usersData;
  });
  const isHydrated = typeof window !== "undefined";

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  }, [users]);

  const login = useCallback((email, password) => {
    const found = users.find(
      (item) =>
        item.email.toLowerCase() === email.toLowerCase() &&
        item.password === password
    );

    if (!found) {
      return { success: false, message: "Invalid email or password." };
    }

    setUser(found);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(found));
    return { success: true, data: found };
  }, [users]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(AUTH_USER_KEY);
  }, []);

  const upsertUser = useCallback((payload) => {
    setUsers((prev) => {
      const exists = prev.some((item) => item.id === payload.id);
      const next = exists
        ? prev.map((item) => (item.id === payload.id ? payload : item))
        : [...prev, payload];

      if (user?.id === payload.id) {
        setUser(payload);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(payload));
      }

      return next;
    });
  }, [user?.id]);

  const value = useMemo(
    () => ({
      user,
      users,
      isHydrated,
      login,
      logout,
      upsertUser,
    }),
    [user, users, isHydrated, login, logout, upsertUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
