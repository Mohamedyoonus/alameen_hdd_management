import "server-only";
import { createClient } from "@supabase/supabase-js";

// Supabase client for the server only. The secret key never reaches the browser.
// Returns null when .env.local has not been filled in yet.
export function getDb() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Database rows use snake_case; the app uses camelCase.
export function toDrive(row) {
  return { id: row.id, name: row.name, storage: row.storage };
}

export function toClone(row) {
  return { id: row.id, driveId: row.drive_id, name: row.name, date: row.clone_date };
}

// Supabase returns at most 1000 rows per request, so read in pages.
async function selectAll(db, table, columns) {
  const pageSize = 1000;
  const rows = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await db
      .from(table)
      .select(columns)
      .order("id")
      .range(from, from + pageSize - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < pageSize) return rows;
  }
}

// Loads every drive and clone.
// Returns { drives, clones }, or { error: "not-configured" | <message> }.
export async function loadData() {
  const db = getDb();
  if (!db) return { error: "not-configured" };

  try {
    const [driveRows, cloneRows] = await Promise.all([
      selectAll(db, "drives", "id, name, storage"),
      selectAll(db, "clones", "id, drive_id, name, clone_date"),
    ]);
    return { drives: driveRows.map(toDrive), clones: cloneRows.map(toClone) };
  } catch (error) {
    console.error("Could not load data from Supabase:", error?.code, error?.message);
    return { error: error?.message || "Unknown database error." };
  }
}
