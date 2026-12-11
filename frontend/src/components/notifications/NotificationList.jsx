import React from "react";

export default function NotificationList({
  notifications,
  onMarkRead,
  emptyMessage,
}) {
  if (!notifications.length) {
    return <p className="px-4 py-5 text-xs text-slate-500">{emptyMessage}</p>;
  }

  return (
    <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
      {notifications.map((notification) => (
        <li
          key={notification.id}
          className={`px-4 py-3 ${
            notification.readAt ? "bg-white" : "bg-blue-50/50"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800">
                {notification.title}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                {notification.message}
              </p>
              <p className="mt-1.5 text-[10px] text-slate-400">
                {new Date(notification.createdAt).toLocaleString()}
              </p>
            </div>
            {!notification.readAt && (
              <button
                type="button"
                onClick={() => onMarkRead(notification.id)}
                className="shrink-0 rounded px-2 py-1 text-[10px] font-medium text-blue-700 hover:bg-blue-100"
              >
                Mark read
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
