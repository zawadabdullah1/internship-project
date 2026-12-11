import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import AccountStatusPage from "../../pages/auth/AccountStatusPage.jsx";

function LoadingSession() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <p role="status" className="text-sm font-medium text-slate-500">
        Checking your LeadFlow session…
      </p>
    </main>
  );
}

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingSession />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (user.accountStatus !== "approved") return <AccountStatusPage />;
  return children;
}

export function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSession />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export function AdminOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSession />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}
