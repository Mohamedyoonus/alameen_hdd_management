"use client";

import { useRef, useState } from "react";
import { Copy, HardDrive, Layers, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createClone,
  createDrive,
  deleteClone,
  deleteDrive,
  updateClone,
  updateDrive,
} from "@/app/actions";
import CloneForm from "@/components/CloneForm";
import CloneTable from "@/components/CloneTable";
import ConfirmDialog from "@/components/ConfirmDialog";
import DashboardCard from "@/components/DashboardCard";
import DriveForm from "@/components/DriveForm";
import HardDiskCard from "@/components/HardDiskCard";
import Header from "@/components/Header";
import Modal from "@/components/Modal";
import SearchFilters from "@/components/SearchFilters";
import Toast from "@/components/Toast";
import {
  LAPTOP_BRANDS,
  countClones,
  findDrive,
  formatDate,
  getLaptopBrand,
  sortByDate,
} from "@/lib/data";

// Calls a Server Action and turns "could not reach the server" into an error result.
async function run(action, ...args) {
  try {
    return await action(...args);
  } catch (error) {
    console.error(error);
    return { error: "Could not reach the server. Please try again." };
  }
}

// The whole app screen. Drives and clones are loaded from the database by the page,
// and every change is saved to the database before the screen updates.
export default function CloneManager({ initialDrives, initialClones }) {
  const [drives, setDrives] = useState(initialDrives);
  const [clones, setClones] = useState(initialClones);
  const [selectedDriveId, setSelectedDriveId] = useState("all");

  // Navbar filters
  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState("all");
  const [date, setDate] = useState("");

  // Which popup is open: "drive", "editDrive", "deleteDrive", "clone" or null
  const [openForm, setOpenForm] = useState(null);

  // Phone menu (☰) with the brand/date filters and the add buttons.
  const [menuOpen, setMenuOpen] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // ---------- What to show ----------

  const selectedDrive = findDrive(drives, selectedDriveId);
  const selectedCloneCount = selectedDrive ? countClones(clones, selectedDrive.id) : 0;
  const query = search.trim().toLowerCase();

  const listClones = sortByDate(clones).filter(
    (clone) =>
      (!selectedDrive || clone.driveId === selectedDrive.id) &&
      (query === "" || clone.name.toLowerCase().includes(query)) &&
      (brand === "all" || getLaptopBrand(clone.name) === brand) &&
      (date === "" || clone.date === date)
  );

  // Brand dropdown options with how many clones each brand has.
  const brandOptions = [...LAPTOP_BRANDS.map((b) => b.name), "Other"].map((name) => ({
    name,
    count: clones.filter((clone) => getLaptopBrand(clone.name) === name).length,
  }));

  const hasFilters = search !== "" || brand !== "all" || date !== "";

  const listTitle = selectedDrive ? `${selectedDrive.name} Clones` : "All Clones";
  const listDetails = [
    selectedDrive ? selectedDrive.storage : `${drives.length} drives`,
    brand !== "all" && brand,
    date && formatDate(date),
    query && `"${search.trim()}"`,
  ]
    .filter(Boolean)
    .join(" · ");

  let emptyMessage = "Add your first clone to get started.";
  if (hasFilters) emptyMessage = "Try a different search, brand or date.";
  else if (selectedDrive) emptyMessage = `${selectedDrive.name} has no clones yet.`;

  // ---------- Notifications ----------

  // type is "success" or "error"
  function showToast(message, type = "success") {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), type === "error" ? 6000 : 3000);
  }

  function hideToast() {
    clearTimeout(toastTimer.current);
    setToast(null);
  }

  // Form handlers return an error message (shown inside the form) when saving fails.

  // ---------- Drives ----------

  async function handleAddDrive(values) {
    const result = await run(createDrive, values);
    if (result.error) return result.error;

    setDrives((current) => [...current, result.drive]);
    setOpenForm(null);
    showToast(`${result.drive.name} (${result.drive.storage}) was added.`);
  }

  // Edit the selected drive's name and storage.
  async function handleUpdateDrive(values) {
    const result = await run(updateDrive, selectedDrive.id, values);
    if (result.error) return result.error;

    setDrives((current) =>
      current.map((drive) => (drive.id === result.drive.id ? result.drive : drive))
    );
    setOpenForm(null);
    showToast(`${result.drive.name} (${result.drive.storage}) was updated.`);
  }

  // Delete the selected drive together with its clones.
  async function handleDeleteDrive() {
    const drive = selectedDrive;
    const cloneCount = selectedCloneCount;
    const result = await run(deleteDrive, drive.id);
    setOpenForm(null);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }

    setDrives((current) => current.filter((d) => d.id !== drive.id));
    setClones((current) => current.filter((clone) => clone.driveId !== drive.id));
    setSelectedDriveId("all");
    showToast(
      cloneCount > 0
        ? `${drive.name} and its ${cloneCount} ${cloneCount === 1 ? "clone were" : "clones were"} deleted.`
        : `${drive.name} was deleted.`
    );
  }

  // Click a drive to see its clones. Click it again to see all clones.
  function selectDrive(driveId) {
    setSelectedDriveId((current) => (current === driveId ? "all" : driveId));
  }

  // ---------- Clones ----------

  async function handleAddClone(values) {
    const result = await run(createClone, values);
    if (result.error) return result.error;

    setClones((current) => [...current, result.clone]);
    setOpenForm(null);
    const driveName = findDrive(drives, result.clone.driveId)?.name ?? "the drive";
    showToast(`"${result.clone.name}" was added to ${driveName}.`);
  }

  async function handleUpdateClone(id, values) {
    const result = await run(updateClone, id, values);
    if (result.error) return result.error;

    setClones((current) => current.map((clone) => (clone.id === id ? result.clone : clone)));
    showToast(`"${result.clone.name}" was updated.`);
  }

  async function handleDeleteClone(cloneToDelete) {
    const result = await run(deleteClone, cloneToDelete.id);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }

    setClones((current) => current.filter((clone) => clone.id !== cloneToDelete.id));
    showToast(`"${cloneToDelete.name}" was deleted.`);
  }

  // ---------- Filters ----------

  // Searching looks through the clones on every drive.
  function changeSearch(value) {
    setSearch(value);
    if (value.trim() !== "") setSelectedDriveId("all");
  }

  function clearFilters() {
    setSearch("");
    setBrand("all");
    setDate("");
  }

  // Add buttons: open the form and close the phone menu.
  function openFormFromMenu(name) {
    setMenuOpen(false);
    setOpenForm(name);
  }

  return (
    <>
      {/* Tablet/desktop: the app fills the whole screen and only the clone list scrolls.
          Phones: the page scrolls normally and the drives row stays at the top. */}
      <div className="md:flex md:h-dvh md:flex-col md:overflow-hidden">
        <Header
          menuOpen={menuOpen}
          onToggleMenu={() => setMenuOpen((open) => !open)}
          filtersActive={brand !== "all" || date !== ""}
          filters={
            <SearchFilters
              search={search}
              onSearchChange={changeSearch}
              brand={brand}
              brandOptions={brandOptions}
              onBrandChange={setBrand}
              date={date}
              onDateChange={setDate}
              onClear={clearFilters}
              menuOpen={menuOpen}
            />
          }
          actions={
            <div className="grid grid-cols-2 gap-2 md:flex">
              <button type="button" onClick={() => openFormFromMenu("drive")} className="btn-dark">
                <Plus className="h-4 w-4" />
                Add HDD/SSD
              </button>
              <button type="button" onClick={() => openFormFromMenu("clone")} className="btn-primary">
                <Plus className="h-4 w-4" />
                Add Clone
              </button>
            </div>
          }
        />

        {/* Totals + drives, all in one line (scrolls sideways when there are many) */}
        <div className="sticky top-0 z-20 border-b border-white/10 bg-navy-900/95 shadow-[0_10px_30px_-15px_rgba(5,12,31,0.6)] backdrop-blur md:static md:shrink-0">
          <div className="flex gap-2 overflow-x-auto px-4 py-2.5 [scrollbar-color:rgba(255,255,255,0.2)_transparent] [scrollbar-width:thin] sm:px-6 lg:px-8">
            <DashboardCard icon={HardDrive} label="Total HDD/SSD" value={drives.length} />
            <DashboardCard
              icon={Copy}
              label="Total Clones"
              value={clones.length}
              tone="blue"
              selected={!selectedDrive}
              onClick={() => setSelectedDriveId("all")}
            />
            <span aria-hidden="true" className="mx-1 w-px shrink-0 bg-white/10" />
            {drives.map((drive) => (
              <HardDiskCard
                key={drive.id}
                drive={drive}
                count={countClones(clones, drive.id)}
                selected={drive.id === selectedDriveId}
                onSelect={selectDrive}
              />
            ))}
            {drives.length === 0 && (
              <button
                type="button"
                onClick={() => setOpenForm("drive")}
                className="flex shrink-0 items-center gap-2 rounded-xl border border-dashed border-white/20 px-4 text-sm font-medium text-slate-300 hover:border-sky-400/60 hover:text-sky-200"
              >
                <Plus className="h-4 w-4" />
                Add your first HDD/SSD
              </button>
            )}
          </div>
        </div>

        <main className="px-3 py-4 sm:px-6 sm:py-5 md:flex md:min-h-0 md:flex-1 md:flex-col lg:px-8">
          {/* Clone list — fills the remaining screen height on tablet/desktop */}
          <section className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.18)] ring-1 ring-slate-200/80 md:min-h-0 md:flex-1">
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-sky-500 text-white shadow-[0_6px_16px_-6px_rgba(37,99,235,0.7)]">
                  {selectedDrive ? <HardDrive className="h-5 w-5" /> : <Layers className="h-5 w-5" />}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-semibold text-slate-900">{listTitle}</h2>
                  <p className="truncate text-sm text-slate-500">{listDetails}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 tabular-nums ring-1 ring-blue-100 ring-inset">
                  {listClones.length} {listClones.length === 1 ? "clone" : "clones"}
                </span>
                {selectedDrive && (
                  <>
                    <button
                      type="button"
                      onClick={() => setOpenForm("editDrive")}
                      className="btn-secondary h-8 gap-1.5 px-3 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenForm("deleteDrive")}
                      className="btn-secondary h-8 gap-1.5 px-3 text-xs text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDriveId("all")}
                      className="btn-secondary h-8 px-3 text-xs"
                    >
                      Show all
                    </button>
                  </>
                )}
              </div>
            </div>

            <CloneTable
              clones={listClones}
              drives={drives}
              onUpdate={handleUpdateClone}
              onDelete={handleDeleteClone}
              emptyMessage={emptyMessage}
            />
          </section>
        </main>
      </div>

      {openForm === "drive" && (
        <Modal title="Add HDD/SSD" onClose={() => setOpenForm(null)}>
          <DriveForm drives={drives} onSubmit={handleAddDrive} onCancel={() => setOpenForm(null)} />
        </Modal>
      )}

      {openForm === "editDrive" && selectedDrive && (
        <Modal title="Edit HDD/SSD" onClose={() => setOpenForm(null)}>
          <DriveForm
            drives={drives}
            initialValues={selectedDrive}
            submitLabel="Save Changes"
            onSubmit={handleUpdateDrive}
            onCancel={() => setOpenForm(null)}
          />
        </Modal>
      )}

      <ConfirmDialog
        open={openForm === "deleteDrive" && Boolean(selectedDrive)}
        title="Delete drive?"
        message={
          selectedDrive
            ? `${selectedDrive.name} (${selectedDrive.storage}) will be deleted${
                selectedCloneCount > 0
                  ? ` along with its ${selectedCloneCount} ${selectedCloneCount === 1 ? "clone" : "clones"}`
                  : ""
              }. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete Drive"
        onConfirm={handleDeleteDrive}
        onCancel={() => setOpenForm(null)}
      />

      {openForm === "clone" && (
        <Modal title="Add Clone" onClose={() => setOpenForm(null)}>
          <CloneForm
            drives={drives}
            fixedDrive={selectedDrive}
            onSubmit={handleAddClone}
            onCancel={() => setOpenForm(null)}
          />
        </Modal>
      )}

      <Toast toast={toast} onClose={hideToast} />
    </>
  );
}
