import React from "react";
import {
  Activity,
  Building2,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  LayoutDashboard,
  Search,
  ShieldCheck,
  Settings,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";

const navigation = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Find Leads", to: "/find-leads", icon: Search },
  { label: "All Leads", to: "/all-leads", icon: Building2 },
  { label: "Lead Enrichment", to: "/enrichment", icon: Sparkles },
  { label: "Lead Qualification", to: "/qualification", icon: Target },
  { label: "Administration", to: "/admin", icon: ShieldCheck, adminOnly: true },
  { label: "Activity Logs", to: "/activity-logs", icon: Activity },
  { label: "Settings", to: "/settings", icon: Settings },
];

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { user } = useAuth();
  const visibleNavigation = navigation.filter(
    (item) => !item.adminOnly || user?.role === "admin",
  );

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-slate-950/50 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-[#111c31] text-slate-300 transition-[width,transform] duration-200 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:w-[76px]" : "md:w-[264px]"}`}
      >
        <div
          className={`flex h-[72px] shrink-0 items-center border-b border-white/[0.08] ${
            collapsed ? "justify-center px-3" : "justify-between px-5"
          }`}
        >
          <NavLink
            to="/dashboard"
            aria-label="LeadFlow dashboard"
            onClick={onCloseMobile}
            className="flex min-w-0 items-center gap-3"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-500 text-white shadow-sm shadow-blue-950/40">
              <Target size={20} strokeWidth={2.2} />
            </span>
            <span
              className={`truncate text-[17px] font-semibold tracking-tight text-white ${
                collapsed ? "md:hidden" : ""
              }`}
            >
              LeadFlow
            </span>
          </NavLink>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white md:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-5"
        >
          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Workspace
            </p>
          )}
          {visibleNavigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `group flex min-h-11 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors ${
                  collapsed ? "md:justify-center md:px-0" : ""
                } ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-950/20"
                    : "text-slate-400 hover:bg-white/[0.07] hover:text-slate-100"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={18}
                    strokeWidth={isActive ? 2.2 : 1.8}
                    className="shrink-0"
                  />
                  <span className={collapsed ? "md:hidden" : ""}>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/[0.08] p-3">
          <a
            href="mailto:support@leadflow.example"
            title={collapsed ? "Help & support" : undefined}
            className={`flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-slate-100 ${
              collapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <CircleHelp size={18} className="shrink-0" />
            <span className={collapsed ? "md:hidden" : ""}>Help & support</span>
          </a>
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="mt-2 hidden min-h-10 w-full items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-white md:flex"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
      </aside>
    </>
  );
}
