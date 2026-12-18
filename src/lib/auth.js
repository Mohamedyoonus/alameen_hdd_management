import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Simple password lock.
// The password lives in the APP_PASSWORD setting (.env.local, or Vercel → Environment Variables).
// After a correct login the browser gets a signed cookie that lasts 30 days.
// Changing APP_PASSWORD logs everyone out.

const COOKIE_NAME = "hcm_session";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

function getPassword() {
  return process.env.APP_PASSWORD || "";
}

export function isPasswordConfigured() {
  return getPassword().length > 0;
}

// A token that can only be made by someone who knows the password.
function makeToken(password) {
  return createHmac("sha256", password).update("hdd-clone-manager-session-v1").digest("hex");
}

function safeEqual(a, b) {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
}

export function isCorrectPassword(input) {
  const password = getPassword();
  if (!password || typeof input !== "string" || input.length === 0) return false;
  return safeEqual(makeToken(input), makeToken(password));
}

export async function isLoggedIn() {
  const password = getPassword();
  if (!password) return false;
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  return typeof token === "string" && safeEqual(token, makeToken(password));
}

export async function startSession() {
  (await cookies()).set(COOKIE_NAME, makeToken(getPassword()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: THIRTY_DAYS,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE_NAME);
}
