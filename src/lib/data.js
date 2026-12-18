import { useSyncExternalStore } from "react";

// Shared helpers used by the app screen. Drives and clones come from the database
// as { id, name, storage } and { id, driveId, name, date } (date is "YYYY-MM-DD").

// Laptop brands for the brand filter. A clone belongs to a brand when its name
// contains the brand name or one of its model names (e.g. "ThinkPad" = Lenovo).
export const LAPTOP_BRANDS = [
  { name: "Acer", keywords: ["acer", "aspire", "nitro", "predator", "swift", "travelmate", "extensa"] },
  { name: "Apple", keywords: ["apple", "macbook", "imac"] },
  { name: "Asus", keywords: ["asus", "vivobook", "zenbook", "rog", "tuf", "expertbook"] },
  { name: "Dell", keywords: ["dell", "latitude", "inspiron", "vostro", "xps", "precision", "alienware", "optiplex"] },
  { name: "Fujitsu", keywords: ["fujitsu", "lifebook"] },
  { name: "HP", keywords: ["hp", "elitebook", "probook", "pavilion", "envy", "omen", "spectre", "victus", "zbook", "prodesk", "elitedesk"] },
  { name: "Huawei", keywords: ["huawei", "matebook"] },
  {
    name: "Lenovo",
    keywords: ["lenovo", "leno", "thinkpad", "ideapad", "thinkbook", "thinkcentre", "thinkcenter", "ideacentre", "ideacenter", "yoga", "legion"],
  },
  { name: "LG", keywords: ["lg", "gram"] },
  { name: "Microsoft", keywords: ["microsoft", "surface"] },
  { name: "MSI", keywords: ["msi"] },
  { name: "Samsung", keywords: ["samsung", "galaxy book"] },
  { name: "Sony", keywords: ["sony", "vaio"] },
  { name: "Toshiba", keywords: ["toshiba", "satellite", "dynabook"] },
  { name: "Xiaomi", keywords: ["xiaomi", "redmibook", "mi notebook"] },
];

// True when `word` appears in `text` as a whole word ("hp" matches "HP Pavilion",
// but not "Chpad").
function hasWord(text, word) {
  return new RegExp(`(^|[^a-z0-9])${word}([^a-z0-9]|$)`).test(text);
}

// "Dell Latitude 5420" -> "Dell", "MacBook Air" -> "Apple", unknown -> "Other"
export function getLaptopBrand(cloneName) {
  const text = cloneName.toLowerCase();
  const brand = LAPTOP_BRANDS.find((b) => b.keywords.some((keyword) => hasWord(text, keyword)));
  return brand ? brand.name : "Other";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2026-12-05" -> "05 Dec 2026"
export function formatDate(isoDate) {
  if (!isoDate) return "";
  const [year, month, day] = isoDate.split("-");
  return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
}

// Date object -> "YYYY-MM-DD" (local time)
export function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function findDrive(drives, driveId) {
  return drives.find((drive) => drive.id === driveId);
}

export function countClones(clones, driveId) {
  return clones.filter((clone) => clone.driveId === driveId).length;
}

// Newest clone date first.
export function sortByDate(clones) {
  return [...clones].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

// Today's date as "YYYY-MM-DD", read in the browser.
// On the server it returns "" because Next.js does not allow reading the
// current time while prerendering a page.
const subscribe = () => () => {};
const getToday = () => toISODate(new Date());
const getServerToday = () => "";

export function useToday() {
  return useSyncExternalStore(subscribe, getToday, getServerToday);
}
