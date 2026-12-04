import React from "react";
import { Download, Trash2, X } from "lucide-react";

export default function BulkActionToolbar({
  selectedCount,
  onDelete,
  onExport,
  onChangeStatus,
  onClear,
}) {
  if (!selectedCount) return null;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs font-semibold text-blue-900">
        {selectedCount} lead{selectedCount === 1 ? "" : "s"} selected
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onExport}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-blue-200 bg-white px-2.5 text-[10px] font-medium text-blue-800 hover:bg-blue-50"
        >
          <Download size={13} />
          Export Selected
        </button>
        <label className="inline-flex h-8 items-center gap-2 rounded-md border border-blue-200 bg-white px-2.5 text-[10px] font-medium text-blue-800">
          Change Status
          <select
            aria-label="Change status for selected leads"
            defaultValue=""
            onChange={(event) => {
              if (event.target.value) {
                onChangeStatus(event.target.value);
                event.target.value = "";
              }
            }}
            className="bg-transparent text-[10px] outline-none"
          >
            <option value="" disabled>
              Choose
            </option>
            <option value="Qualified">Qualified</option>
            <option value="Unqualified">Unqualified</option>
            <option value="Pending">Pending</option>
          </select>
        </label>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-rose-200 bg-white px-2.5 text-[10px] font-medium text-rose-700 hover:bg-rose-50"
        >
          <Trash2 size={13} />
          Delete Selected
        </button>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-[10px] font-medium text-blue-700 hover:bg-blue-100"
        >
          <X size={13} />
          Clear Selection
        </button>
      </div>
    </div>
  );
}
