"use client";
import { create } from "zustand";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  /**
   * Hydrate auth state from localStorage on app load.
   */
  hydrate: () => {
    if (typeof window === "undefined") return;
    try {
      const token = localStorage.getItem("documind_token");
      const user = localStorage.getItem("documind_user");
      if (token && user) {
        set({
          token,
          user: JSON.parse(user),
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
    } catch {
      localStorage.removeItem("documind_token");
      localStorage.removeItem("documind_user");
      set({ isLoading: false });
    }
  },

  /**
   * Log in with credentials.
   */
  login: async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Login failed");
    }

    const { user, token } = data.data;
    localStorage.setItem("documind_token", token);
    localStorage.setItem("documind_user", JSON.stringify(user));
    set({ user, token, isAuthenticated: true });
    return data;
  },

  /**
   * Register a new account.
   */
  register: async (name, email, password) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Registration failed");
    }

    const { user, token } = data.data;
    localStorage.setItem("documind_token", token);
    localStorage.setItem("documind_user", JSON.stringify(user));
    set({ user, token, isAuthenticated: true });
    return data;
  },

  /**
   * Log out and clear stored state.
   */
  logout: () => {
    localStorage.removeItem("documind_token");
    localStorage.removeItem("documind_user");
    set({ user: null, token: null, isAuthenticated: false });
  },

  /**
   * Get the current auth header.
   */
  getAuthHeader: () => {
    const { token } = get();
    return token ? { Authorization: `Bearer ${token}` } : {};
  },
}));

export default useAuthStore;
