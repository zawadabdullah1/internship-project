import React from "react";

export default function ChartCard({
  title,
  subtitle,
  action,
  children,
  className = "",
  contentClassName = "",
}) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.02] sm:p-6 ${className}`}
    >
      <div className="mb-5 flex min-h-10 items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-slate-900">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-xs leading-5 text-slate-500">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      <div className={contentClassName}>{children}</div>
    </section>
  );
}
