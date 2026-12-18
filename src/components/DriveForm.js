"use client";

import { useId, useState } from "react";
import { Save } from "lucide-react";

// HDD/SSD form: Name and Storage. Used for both adding and editing a drive.
// When editing, `initialValues` holds the drive (storage like "500 GB").
export default function DriveForm({
  drives,
  initialValues,
  submitLabel = "Save Drive",
  onSubmit,
  onCancel,
}) {
  const id = useId();
  const [initialSize, initialUnit] = (initialValues?.storage ?? "").split(" ");
  const [name, setName] = useState(initialValues?.name ?? "");
  const [size, setSize] = useState(initialSize ?? "");
  const [unit, setUnit] = useState(initialUnit === "GB" ? "GB" : "TB");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const trimmedName = name.trim();
    const amount = Number(size);

    const newErrors = {};
    if (!trimmedName) {
      newErrors.name = "Please enter a drive name.";
    } else if (
      drives.some(
        (d) => d.id !== initialValues?.id && d.name.toLowerCase() === trimmedName.toLowerCase()
      )
    ) {
      newErrors.name = "A drive with this name already exists.";
    }
    if (!(amount > 0)) newErrors.storage = "Please enter the storage size.";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    // Save to the database. If it fails, show the message in the form.
    setSaving(true);
    const saveError = await onSubmit({ name: trimmedName, storage: `${amount} ${unit}` });
    setSaving(false);
    if (saveError) setErrors({ form: saveError });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor={`${id}-name`} className="label">
          Name
        </label>
        <input
          id={`${id}-name`}
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. HDD 6 or SSD 4"
          autoFocus
          aria-invalid={Boolean(errors.name)}
          className="input"
        />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor={`${id}-size`} className="label">
          Storage
        </label>
        <div className="flex gap-2">
          <input
            id={`${id}-size`}
            type="number"
            inputMode="decimal"
            min="1"
            step="any"
            value={size}
            onChange={(event) => setSize(event.target.value)}
            placeholder="e.g. 500"
            aria-invalid={Boolean(errors.storage)}
            className="input"
          />
          <select
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
            aria-label="Storage unit"
            className="input w-24 shrink-0"
          >
            <option value="GB">GB</option>
            <option value="TB">TB</option>
          </select>
        </div>
        {errors.storage && <p className="mt-1 text-sm text-red-600">{errors.storage}</p>}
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
