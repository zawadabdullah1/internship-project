import React, { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import useNotifications from "../../hooks/useNotifications.js";
import NotificationList from "../notifications/NotificationList.jsx";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/find-leads": "Find Leads",
  "/all-leads": "All Leads",
  "/enrichment": "Lead Enrichment",
  "/qualification": "Lead Qualification",
  "/admin": "Administration",
  "/activity-logs": "Activity Logs",
  "/settings": "Settings",
};

const searchablePages = Object.entries(pageTitles).map(([path, title]) => ({
  path,
  title,
}));

export default function Navbar({ onOpenMobile, theme, onToggleTheme }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    notifications,
    unreadCount,
    loading: notificationsLoading,
    error: notificationError,
    markRead,
  } = useNotifications({ pollIntervalMs: 30000 });
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const searchRef = useRef(null);
  const notificationRef = useRef(null);
  const profileRef = useRef(null);
  const title = pageTitles[pathname] ?? "Dashboard";
  const initials = (user?.name ?? "User")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
  const matchingPages = searchablePages.filter(
    (page) =>
      (page.path !== "/admin" || user?.role === "admin") &&
      page.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    function handleOutsideClick(event) {
      if (!searchRef.current?.contains(event.target)) setSearchOpen(false);
      if (!notificationRef.current?.contains(event.target))
        setNotificationsOpen(false);
      if (!profileRef.current?.contains(event.target)) setProfileOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function openFirstSearchResult(event) {
    event.preventDefault();
    if (matchingPages[0]) {
      navigate(matchingPages[0].path);
      setQuery("");
      setSearchOpen(false);
    }
  }

  async function handleLogout() {
    setLogoutError("");
    setLoggingOut(true);
    try {
      await logout();
      setProfileOpen(false);
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Unable to sign out right now.",
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
        >
          <Menu size={20} />
        </button>
        <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
          {title}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        <div className="relative hidden sm:block" ref={searchRef}>
          <form onSubmit={openFirstSearchResult}>
            <Search
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              aria-label="Search LeadFlow pages"
              aria-expanded={searchOpen}
              aria-controls="global-search-results"
              placeholder="Search pages..."
              className="h-10 w-48 rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-[13px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-500/10 lg:w-64"
            />
          </form>
          {searchOpen && (
            <div
              id="global-search-results"
              className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10"
            >
              <p className="px-2.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {query.trim() ? "Matching pages" : "Go to a page"}
              </p>
              {matchingPages.length ? (
                matchingPages.map((page) => (
                  <Link
                    key={page.path}
                    to={page.path}
                    onClick={() => {
                      setQuery("");
                      setSearchOpen(false);
                    }}
                    className="block rounded-lg px-2.5 py-2 text-[13px] text-slate-700 transition hover:bg-slate-50 hover:text-blue-700"
                  >
                    {page.title}
                  </Link>
                ))
              ) : (
                <p className="px-2.5 py-3 text-[13px] text-slate-500">
                  No pages match “{query}”
                </p>
              )}
            </div>
          )}
        </div>

        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={() => setNotificationsOpen((open) => !open)}
            aria-label={
              unreadCount
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            aria-expanded={notificationsOpen}
            className="relative rounded-lg p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-blue-600 px-1 text-[9px] font-semibold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 top-12 z-50 w-[min(19rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg shadow-slate-900/10">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">
                  Notifications
                </p>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                  {unreadCount ? `${unreadCount} unread` : "All caught up"}
                </span>
              </div>
              {notificationError && (
                <p role="alert" className="px-4 pt-3 text-xs text-rose-700">
                  {notificationError}
                </p>
              )}
              {notificationsLoading ? (
                <p role="status" className="px-4 py-5 text-xs text-slate-500">
                  Loading notifications…
                </p>
              ) : (
                <NotificationList
                  notifications={notifications}
                  onMarkRead={markRead}
                  emptyMessage="No notifications yet."
                />
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            theme === "dark" ? "Switch to bright theme" : "Switch to dark theme"
          }
          aria-pressed={theme === "dark"}
          title={
            theme === "dark" ? "Switch to bright theme" : "Switch to dark theme"
          }
          className="rounded-lg p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <div className="relative border-l border-slate-200 pl-2 sm:pl-3" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((open) => !open)}
            aria-label="Account menu"
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-slate-50"
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/70">
              {initials}
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-[13px] font-semibold leading-4 text-slate-800">
                {user?.name}
              </span>
              <span className="block pt-0.5 text-[11px] leading-3 text-slate-500">
                {user?.email}
              </span>
            </span>
            <ChevronDown
              size={15}
              className="hidden text-slate-400 sm:block"
            />
          </button>
          {profileOpen && (
            <div className="absolute right-0 top-12 z-50 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10">
              <div className="border-b border-slate-100 px-3 py-2.5">
                <p className="text-[13px] font-semibold text-slate-800">
                  {user?.name}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {user?.email}
                </p>
              </div>
              <Link
                to="/settings"
                onClick={() => setProfileOpen(false)}
                className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] text-slate-700 transition hover:bg-slate-50"
              >
                <UserRound size={16} className="text-slate-400" />
                Account profile
              </Link>
              <Link
                to="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] text-slate-700 transition hover:bg-slate-50"
              >
                <Settings size={16} className="text-slate-400" />
                Workspace settings
              </Link>
              {logoutError && (
                <p role="alert" className="px-3 py-2 text-xs text-rose-700">
                  {logoutError}
                </p>
              )}
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13px] text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
              >
                <LogOut size={16} />
                {loggingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
