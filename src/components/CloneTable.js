"use client";

import { useState } from "react";
import { HardDrive, Inbox, Pencil, Trash2 } from "lucide-react";
import { findDrive, formatDate, getLaptopBrand } from "@/lib/data";
import CloneForm from "./CloneForm";
import ConfirmDialog from "./ConfirmDialog";
import Modal from "./Modal";

// Small coloured dot shown next to each laptop brand.
const BRAND_DOT_COLORS = {
  Dell: "bg-sky-500",
  HP: "bg-blue-600",
  Lenovo: "bg-rose-500",
  Asus: "bg-indigo-500",
  Acer: "bg-emerald-500",
  Apple: "bg-slate-400",
  Fujitsu: "bg-red-500",
  MSI: "bg-red-600",
  Samsung: "bg-blue-800",
  Microsoft: "bg-amber-500",
  Toshiba: "bg-red-700",
};

// Column title cell. On tablet/desktop the titles stay fixed while the list scrolls.
const TH =
  "bg-slate-50 px-3 py-3 shadow-[inset_0_-1px_0_var(--color-slate-200)] sm:px-5 md:sticky md:top-0 md:z-10";

// Clone list: S.No, Clone Name, HDD/SSD, Clone Date, plus Edit/Delete buttons.
// Pass the clones already filtered and sorted in the order to show.
export default function CloneTable({
  clones,
  drives,
  onUpdate,
  onDelete,
  emptyMessage = "No clone records found.",
}) {
  const [editingClone, setEditingClone] = useState(null);
  const [deletingClone, setDeletingClone] = useState(null);

  // Returns an error message to the form if saving fails.
  async function handleEditSave(values) {
    const error = await onUpdate(editingClone.id, values);
    if (error) return error;
    setEditingClone(null);
  }

  async function handleDeleteConfirm() {
    await onDelete(deletingClone);
    setDeletingClone(null);
  }

  if (clones.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 py-16 text-center md:flex-1 md:justify-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-500 ring-8 ring-blue-50/50">
          <Inbox className="h-6 w-6" />
        </span>
        <p className="mt-3 text-sm font-medium text-slate-900">No clones found</p>
        <p className="mt-1 text-sm text-slate-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      {/* On tablet/desktop this box fills the card and scrolls; the column titles stay on top. */}
      <div className="overflow-x-auto md:min-h-0 md:flex-1 md:overflow-y-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <th scope="col" className={`${TH} w-12 sm:w-16`}>
                S.No
              </th>
              <th scope="col" className={TH}>
                Clone Name
              </th>
              <th scope="col" className={`${TH} hidden sm:table-cell`}>
                HDD/SSD
              </th>
              <th scope="col" className={`${TH} hidden sm:table-cell`}>
                Clone Date
              </th>
              <th scope="col" className={`${TH} text-right`}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {clones.map((clone, index) => {
              const drive = findDrive(drives, clone.driveId);
              const brand = getLaptopBrand(clone.name);
              return (
                <tr key={clone.id} className="transition-colors hover:bg-blue-50/40">
                  <td className="px-3 py-2.5 text-slate-400 tabular-nums sm:px-5">{index + 1}</td>
                  <td className="px-3 py-2.5 sm:px-5">
                    <p className="font-medium text-slate-900">{clone.name}</p>
                    {brand !== "Other" && (
                      <p className="mt-0.5 hidden items-center gap-1.5 text-xs text-slate-500 sm:flex">
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${BRAND_DOT_COLORS[brand] ?? "bg-slate-400"}`}
                        />
                        {brand}
                      </p>
                    )}
                    {/* Phones: brand, drive and date in one small line under the name */}
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 sm:hidden">
                      {brand !== "Other" && (
                        <span className="flex items-center gap-1">
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${BRAND_DOT_COLORS[brand] ?? "bg-slate-400"}`}
                          />
                          {brand}
                        </span>
                      )}
                      {drive && (
                        <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 font-semibold text-blue-700 ring-1 ring-blue-100 ring-inset">
                          <HardDrive className="h-3 w-3 text-blue-500" />
                          {drive.name}
                        </span>
                      )}
                      <span className="tabular-nums">{formatDate(clone.date)}</span>
                    </p>
                  </td>
                  <td className="hidden px-3 py-2.5 whitespace-nowrap sm:table-cell sm:px-5">
                    {drive && (
                      <>
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100 ring-inset">
                          <HardDrive className="h-3.5 w-3.5 text-blue-500" />
                          {drive.name}
                        </span>
                        <span className="ml-2 hidden text-xs text-slate-400 sm:inline">
                          {drive.storage}
                        </span>
                      </>
                    )}
                  </td>
                  <td className="hidden px-3 py-2.5 whitespace-nowrap text-slate-600 tabular-nums sm:table-cell sm:px-5">
                    {formatDate(clone.date)}
                  </td>
                  <td className="px-3 py-2.5 sm:px-5">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingClone(clone)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-700"
                        aria-label={`Edit ${clone.name}`}
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingClone(clone)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${clone.name}`}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editingClone && (
        <Modal title="Edit Clone" onClose={() => setEditingClone(null)}>
          <CloneForm
            drives={drives}
            initialValues={editingClone}
            submitLabel="Save Changes"
            onSubmit={handleEditSave}
            onCancel={() => setEditingClone(null)}
          />
        </Modal>
      )}

      <ConfirmDialog
        open={deletingClone !== null}
        title="Delete clone?"
        message={`"${deletingClone?.name}" will be permanently removed. This cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingClone(null)}
      />
    </>
  );
}
