"use server";

// Server Actions: login/logout, and every add / edit / delete saved to Supabase.
// Each function returns either the saved record or { error: "message" }.

import { endSession, isCorrectPassword, isLoggedIn, isPasswordConfigured, startSession } from "@/lib/auth";
import { getDb, toClone, toDrive } from "@/lib/db";

const NOT_CONNECTED = "The database is not connected. Add your Supabase keys to the settings.";
const NOT_LOGGED_IN = "You are logged out. Please reload the page and log in again.";

// Every data action starts here: only logged-in users can reach the database.
async function openDb() {
  if (!(await isLoggedIn())) return { accessError: NOT_LOGGED_IN };
  const db = getDb();
  if (!db) return { accessError: NOT_CONNECTED };
  return { db };
}

// ---------- Login ----------

export async function login(password) {
  if (!isPasswordConfigured()) {
    return { error: "No password is set up yet. Add APP_PASSWORD to the settings." };
  }
  if (!isCorrectPassword(password)) {
    // Small delay makes guessing passwords slower.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { error: "Wrong password. Please try again." };
  }
  await startSession();
  return { ok: true };
}

export async function logout() {
  await endSession();
  return { ok: true };
}

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function isValidId(value) {
  return Number.isInteger(value) && value > 0;
}

function isValidStorage(value) {
  return /^\d+(\.\d+)? (GB|TB)$/.test(value); // e.g. "500 GB", "1.5 TB"
}

function isValidDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

// Turns a database error into a message people can understand.
function friendlyError(error, fallback) {
  if (error?.code === "23505") return "A drive with this name already exists.";
  if (error?.code === "23503") return "That drive no longer exists. Please reload the page.";
  if (error?.code === "PGRST116") return "This record no longer exists. Please reload the page.";
  console.error("Supabase error:", error?.code, error?.message);
  return fallback;
}

function readDrive(values) {
  const name = cleanText(values?.name, 60);
  const storage = cleanText(values?.storage, 20);
  if (!name || !isValidStorage(storage)) return null;
  return { name, storage };
}

function readClone(values) {
  const name = cleanText(values?.name, 120);
  const driveId = values?.driveId;
  const date = values?.date;
  if (!name || !isValidId(driveId) || !isValidDate(date)) return null;
  return { drive_id: driveId, name, clone_date: date };
}

// ---------- Drives ----------

export async function createDrive(values) {
  const { db, accessError } = await openDb();
  if (accessError) return { error: accessError };

  const drive = readDrive(values);
  if (!drive) return { error: "Please enter a valid name and storage." };

  const { data, error } = await db.from("drives").insert(drive).select("id, name, storage").single();
  if (error) return { error: friendlyError(error, "Could not save the drive. Please try again.") };
  return { drive: toDrive(data) };
}

export async function updateDrive(id, values) {
  const { db, accessError } = await openDb();
  if (accessError) return { error: accessError };

  const drive = readDrive(values);
  if (!isValidId(id) || !drive) return { error: "Please enter a valid name and storage." };

  const { data, error } = await db
    .from("drives")
    .update(drive)
    .eq("id", id)
    .select("id, name, storage")
    .single();
  if (error) return { error: friendlyError(error, "Could not update the drive. Please try again.") };
  return { drive: toDrive(data) };
}

// Deleting a drive also deletes its clones (handled by the database).
export async function deleteDrive(id) {
  const { db, accessError } = await openDb();
  if (accessError) return { error: accessError };
  if (!isValidId(id)) return { error: "Invalid drive." };

  const { error } = await db.from("drives").delete().eq("id", id);
  if (error) return { error: friendlyError(error, "Could not delete the drive. Please try again.") };
  return { ok: true };
}

// ---------- Clones ----------

export async function createClone(values) {
  const { db, accessError } = await openDb();
  if (accessError) return { error: accessError };

  const clone = readClone(values);
  if (!clone) return { error: "Please enter a clone name, date and drive." };

  const { data, error } = await db
    .from("clones")
    .insert(clone)
    .select("id, drive_id, name, clone_date")
    .single();
  if (error) return { error: friendlyError(error, "Could not save the clone. Please try again.") };
  return { clone: toClone(data) };
}

export async function updateClone(id, values) {
  const { db, accessError } = await openDb();
  if (accessError) return { error: accessError };

  const clone = readClone(values);
  if (!isValidId(id) || !clone) return { error: "Please enter a clone name, date and drive." };

  const { data, error } = await db
    .from("clones")
    .update(clone)
    .eq("id", id)
    .select("id, drive_id, name, clone_date")
    .single();
  if (error) return { error: friendlyError(error, "Could not update the clone. Please try again.") };
  return { clone: toClone(data) };
}

export async function deleteClone(id) {
  const { db, accessError } = await openDb();
  if (accessError) return { error: accessError };
  if (!isValidId(id)) return { error: "Invalid clone." };

  const { error } = await db.from("clones").delete().eq("id", id);
  if (error) return { error: friendlyError(error, "Could not delete the clone. Please try again.") };
  return { ok: true };
}
