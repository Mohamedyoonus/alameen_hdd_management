"use client";

import { useId, useState } from "react";
import { HardDrive, Save } from "lucide-react";
import { useToday } from "@/lib/data";

// Clone form: Clone Name and Clone Date.
// - When `fixedDrive` is given (a drive is selected), the clone goes to that drive.
// - Otherwise a drive dropdown is shown (used when "All" is selected, and when editing).
export default function CloneForm({
  drives,
  fixedDrive,
  initialValues,
  submitLabel = "Save Clone",
  onSubmit,
  onCancel,
}) {
  const id = useId();
  const today = useToday();
  const [driveId, setDriveId] = useState(initialValues?.driveId ?? "");
  const [name, setName] = useState(initialValues?.name ?? "");
  // `null` means "use today's date".
  const [date, setDate] = useState(initialValues?.date ?? null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const dateValue = date ?? today;

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const trimmedName = name.trim();
    const newErrors = {};
    if (!fixedDrive && !driveId) newErrors.driveId = "Please select a drive.";
    if (!trimmedName) newErrors.name = "Please enter a clone name.";
    if (!dateValue) newErrors.date = "Please choose a clone date.";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    // Save to the database. If it fails, show the message in the form.
    setSaving(true);
    const saveError = await onSubmit({
      driveId: fixedDrive ? fixedDrive.id : Number(driveId),
      name: trimmedName,
      date: dateValue,
    });
    setSaving(false);
    if (saveError) setErrors({ form: saveError });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {fixedDrive ? (
        <div className="flex items-center gap-3 rounded-lg bg-blue-50 px-3 py-2.5 text-sm text-slate-700">
          <HardDrive className="h-4 w-4 shrink-0 text-blue-600" />
          <span>
            Adding to <strong className="font-semibold text-slate-900">{fixedDrive.name}</strong>
            <span className="text-slate-500"> · {fixedDrive.storage}</span>
          </span>
        </div>
      ) : (
        <div>
          <label htmlFor={`${id}-drive`} className="label">
            Drive
          </label>
          <select
            id={`${id}-drive`}
            value={driveId}
            onChange={(event) => setDriveId(event.target.value)}
            aria-invalid={Boolean(errors.driveId)}
            className="input"
          >
            <option value="">Select a drive</option>
            {drives.map((drive) => (
              <option key={drive.id} value={drive.id}>
                {drive.name} — {drive.storage}
              </option>
            ))}
          </select>
          {errors.driveId && <p className="mt-1 text-sm text-red-600">{errors.driveId}</p>}
        </div>
      )}

      <div>
        <label htmlFor={`${id}-name`} className="label">
          Clone Name
        </label>
        <input
          id={`${id}-name`}
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Dell Latitude 5420"
          autoFocus
          aria-invalid={Boolean(errors.name)}
          className="input"
        />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor={`${id}-date`} className="label">
          Clone Date
        </label>
        <input
          id={`${id}-date`}
          type="date"
          value={dateValue}
          onChange={(event) => setDate(event.target.value)}
          aria-invalid={Boolean(errors.date)}
          className="input"
        />
        {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
      </div>

      {errors.form && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errors.form}</p>
      )}

      <div className="flex justify-end gap-3 pt-1">
        <button type="button" onClick={onCancel} disabled={saving} className="btn-secondary disabled:opacity-50">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn-primary disabled:opacity-70">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
