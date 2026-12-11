import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiRequest } from "../services/apiClient.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bootstrapError, setBootstrapError] = useState("");

  const refreshUser = useCallback(async () => {
    try {
      const result = await apiRequest("/auth/me");
      setUser(result.user);
      return result.user;
    } catch (error) {
      if (error.status === 401) setUser(null);
      throw error;
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me")
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (active && error.status !== 401) {
          setBootstrapError(
            error instanceof Error
              ? `Unable to reach the LeadFlow API: ${error.message}`
              : "Unable to reach the LeadFlow API.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: credentials,
    });
    setUser(result.user);
    setBootstrapError("");
    return result.user;
  }

  async function register(details) {
    const result = await apiRequest("/auth/register", {
      method: "POST",
      body: details,
    });
    setUser(result.user);
    setBootstrapError("");
    return result.user;
  }

  async function logout() {
    await apiRequest("/auth/logout", { method: "POST" });
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      bootstrapError,
      login,
      register,
      logout,
      refreshUser,
      invalidateSession: () => setUser(null),
    }),
    [user, loading, bootstrapError, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
