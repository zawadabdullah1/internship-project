import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { apiRequest } from "../services/apiClient.js";

export default function useNotifications({ pollIntervalMs = 0 } = {}) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setLoading(false);
      return;
    }
    try {
      const result = await apiRequest("/notifications");
      setNotifications(result.data);
      setError("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    setLoading(true);
    void refresh();
    if (!pollIntervalMs) return undefined;
    const timer = window.setInterval(() => void refresh(), pollIntervalMs);
    return () => window.clearInterval(timer);
  }, [refresh, pollIntervalMs]);

  const markRead = useCallback(async (id) => {
    try {
      const result = await apiRequest(
        `/notifications/${encodeURIComponent(id)}/read`,
        { method: "PATCH" },
      );
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id
            ? { ...notification, readAt: result.notification.readAt }
            : notification,
        ),
      );
      setError("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update this notification.",
      );
    }
  }, []);

  return {
    notifications,
    unreadCount: notifications.filter((notification) => !notification.readAt)
      .length,
    loading,
    error,
    refresh,
    markRead,
  };
}
