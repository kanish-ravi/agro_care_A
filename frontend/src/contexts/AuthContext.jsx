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

  const signIn = async (username, password) => {
    try {
      const data = await apiPost("/api/auth/login", { username, password });
      const u = {
        username: data.user.username,
        displayName: data.user.displayName || "Ranjith",
        token: data.token,
        location: data.user.location,
      };
      setUser(u);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      return { success: true };
    } catch (e) {
      return { success: false, error: e?.message || "Invalid username or password" };
    }
  };

  const signUp = async (username, password, locationName = "", lat = null, lon = null) => {
    try {
      const data = await apiPost("/api/auth/signup", {
        username,
        password,
        locationName: locationName || "My Farm",
        lat,
        lon,
      });
      const u = {
        username: data.user.username,
        displayName: data.user.displayName || "Ranjith",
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

  const signOut = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
