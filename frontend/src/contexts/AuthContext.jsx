import { createContext, useContext, useState, useEffect } from "react";
import { apiPost } from "@/lib/api";

const AuthContext = createContext(undefined);

const STORAGE_KEY = "agrocare_user";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setUser(JSON.parse(stored));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      localStorage.removeItem(STORAGE_KEY);
    };
    window.addEventListener("agrocare:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("agrocare:unauthorized", handleUnauthorized);
  }, []);

  const signIn = async (usernameOrEmail, password) => {
    try {
      const data = await apiPost("/api/auth/login", { usernameOrEmail, password });
      const u = {
        id: data.user.id,
        username: data.user.username,
        email: data.user.email,
        displayName: data.user.displayName || data.user.username,
        token: data.token,
        location: data.user.location,
      };
      setUser(u);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      return { success: true };
    } catch (e) {
      return { success: false, error: e?.message || "Invalid username/email or password" };
    }
  };

  const signUp = async (username, email, password, confirmPassword, location) => {
    try {
      const data = await apiPost("/api/auth/signup", {
        username,
        email,
        password,
        confirmPassword,
        locationName: location?.name || "",
        city: location?.city || "",
        state: location?.state || "",
        country: location?.country || "",
        lat: location?.lat || null,
        lon: location?.lon || null,
      });
      const u = {
        id: data.user.id,
        username: data.user.username,
        email: data.user.email,
        displayName: data.user.displayName || data.user.username,
        token: data.token,
        location: data.user.location,
      };
      setUser(u);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      return { success: true };
    } catch (e) {
      return { success: false, error: e?.message || "Sign up failed" };
    }
  };

  const updateUser = (updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        ...updates,
        location: updates.location !== undefined ? updates.location : prev.location,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const signOut = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
