import React, { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

export default function DeleteConfirmationModal({
  open,
  leadNames,
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!open) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const isBulk = leadNames.length > 1;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-950/20 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertTriangle size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="delete-title" className="text-sm font-semibold text-slate-900">
              Delete {isBulk ? `${leadNames.length} leads` : "lead"}?
            </h2>
            <p className="mt-1.5 text-xs leading-5 text-slate-500">
              This action cannot be undone.{" "}
              {isBulk
                ? "The selected leads will be removed from this browser."
                : `“${leadNames[0]}” will be removed from this browser.`}
            </p>
            {isBulk && (
              <ul className="mt-3 max-h-24 list-inside list-disc overflow-y-auto text-[11px] text-slate-600">
                {leadNames.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            )}
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close delete confirmation"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100"
          >
            <X size={16} />
          </button>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-9 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white transition hover:bg-rose-700"
          >
            Delete {isBulk ? "Selected" : "Lead"}
          </button>
        </div>
      </section>
    </div>
  );
}
