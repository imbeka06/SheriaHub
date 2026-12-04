"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { api } from "../lib/api";

type User = {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "LECTURER" | "RESEARCHER" | "ADMIN";
  institution?: string | null;
  programme?: string | null;
  yearOfStudy?: string | null;
  courses?: string | null;
  researchInterests?: string | null;
  academicGoals?: string | null;
  learningPreferences?: string | null;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (data: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  updateProfile: (data: any) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mirror the session token into a cookie so server middleware can gate routes.
function setTokenCookie(token: string) {
  document.cookie = `sheriahub_token=${token}; path=/; max-age=604800; samesite=lax`;
}
function clearTokenCookie() {
  document.cookie = "sheriahub_token=; path=/; max-age=0";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check for saved token on initial load
  useEffect(() => {
    const token = localStorage.getItem("sheriahub_token");
    if (token) {
      setTokenCookie(token);
      api.getMe(token)
        .then((data) => setUser(data.user))
        .catch(() => {
          localStorage.removeItem("sheriahub_token");
          clearTokenCookie();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (data: any) => {
    const res = await api.login(data);
    localStorage.setItem("sheriahub_token", res.token);
    setTokenCookie(res.token);
    setUser(res.user);
  };

  const register = async (data: any) => {
    const res = await api.register(data);
    localStorage.setItem("sheriahub_token", res.token);
    setTokenCookie(res.token);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem("sheriahub_token");
    clearTokenCookie();
    setUser(null);
  };

  const updateProfile = async (data: any) => {
    const token = localStorage.getItem("sheriahub_token");
    if (!token) return;
    const res = await api.updateProfile(token, data);
    setUser(res.user);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};