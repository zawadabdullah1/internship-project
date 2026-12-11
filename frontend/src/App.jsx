import React, { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import {
  AdminOnly,
  GuestOnly,
  RequireAuth,
} from "./components/auth/AuthRoutes.jsx";
import DashboardLayout from "./components/layout/DashboardLayout.jsx";
import { LeadsProvider } from "./contexts/LeadsContext.jsx";

const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const AllLeadsPage = lazy(() => import("./pages/AllLeadsPage.jsx"));
const FindLeadsPage = lazy(() => import("./pages/FindLeadsPage.jsx"));
const EnrichmentPage = lazy(() => import("./pages/EnrichmentPage.jsx"));
const QualificationPage = lazy(() => import("./pages/QualificationPage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const PlaceholderPage = lazy(() => import("./pages/PlaceholderPage.jsx"));
const LoginPage = lazy(() => import("./pages/auth/LoginPage.jsx"));
const SignUpPage = lazy(() => import("./pages/auth/SignUpPage.jsx"));

const pages = [
  {
    path: "dashboard",
    title: "Dashboard",
    description:
      "Your lead generation workspace at a glance. Dashboard analytics and activity will appear here.",
  },
  {
    path: "find-leads",
    title: "Find Leads",
    description:
      "Discover business prospects by industry, location, and the criteria that matter to your team.",
  },
  {
    path: "all-leads",
    title: "All Leads",
    description:
      "Review and manage the business leads collected for your workspace.",
  },
  {
    path: "enrichment",
    title: "Lead Enrichment",
    description:
      "Review lead profiles and their data enrichment status.",
  },
  {
    path: "qualification",
    title: "Lead Qualification",
    description:
      "Prioritize prospects using qualification criteria and lead scores.",
  },
  {
    path: "admin",
    title: "Administration",
    description: "Manage account access and review organization-wide leads.",
  },
  {
    path: "activity-logs",
    title: "Activity Logs",
    description:
      "Keep track of recent actions and lead generation activity.",
  },
  {
    path: "settings",
    title: "Settings",
    description:
      "Manage your LeadFlow workspace preferences.",
  },
];

export default function App() {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          className="p-6 text-center text-sm text-slate-500"
        >
          Loading LeadFlow...
        </div>
      }
    >
      <Routes>
        <Route
          path="/login"
          element={
            <GuestOnly>
              <LoginPage />
            </GuestOnly>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestOnly>
              <SignUpPage />
            </GuestOnly>
          }
        />
        <Route path="/register" element={<Navigate to="/signup" replace />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route
          element={
            <RequireAuth>
              <LeadsProvider>
                <DashboardLayout />
              </LeadsProvider>
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          {pages.map((page) => (
            <Route
              key={page.path}
              path={page.path}
              element={
                page.path === "dashboard" ? (
                  <DashboardPage />
                ) : page.path === "find-leads" ? (
                  <FindLeadsPage />
                ) : page.path === "all-leads" ? (
                  <AllLeadsPage />
                ) : page.path === "enrichment" ? (
                  <EnrichmentPage />
                ) : page.path === "qualification" ? (
                  <QualificationPage />
                ) : page.path === "admin" ? (
                  <AdminOnly>
                    <AdminPage />
                  </AdminOnly>
                ) : (
                  <PlaceholderPage
                    title={page.title}
                    description={page.description}
                  />
                )
              }
            />
          ))}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
