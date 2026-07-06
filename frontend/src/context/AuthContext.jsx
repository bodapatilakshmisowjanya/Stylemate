import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("stylemate_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      localStorage.removeItem("stylemate_user");
      localStorage.removeItem("stylemate_token");
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("stylemate_token", data.access_token);
      localStorage.setItem("stylemate_user", JSON.stringify(data.user));
      setUser(data.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.response?.data?.detail || "Login failed" };
    } finally {
      setLoading(false);
    }
  };

  const signup = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/signup", payload);
      localStorage.setItem("stylemate_token", data.access_token);
      localStorage.setItem("stylemate_user", JSON.stringify(data.user));
      setUser(data.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.response?.data?.detail || "Signup failed" };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("stylemate_token");
    localStorage.removeItem("stylemate_user");
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, signup, logout, isLoggedIn: Boolean(user) }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}