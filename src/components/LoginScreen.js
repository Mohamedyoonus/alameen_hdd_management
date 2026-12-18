"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LockKeyhole, LogIn } from "lucide-react";
import { login } from "@/app/actions";

// Password screen shown before the app. `configured` is false when APP_PASSWORD is missing.
export default function LoginScreen({ configured }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy || !password) return;

    setBusy(true);
    setError("");

    let result;
    try {
      result = await login(password);
    } catch {
      result = { error: "Could not reach the server. Please try again." };
    }

    if (result.error) {
      setBusy(false);
      setError(result.error);
      return;
    }

    // Logged in: reload the page data to show the app.
    router.refresh();
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy-950 p-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.18),transparent_60%)]"
      />

      <div className="relative w-full max-w-sm rounded-2xl bg-white/[0.04] p-6 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.6)] ring-1 ring-white/10 backdrop-blur sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/logo.png"
            alt="Logo"
            width={72}
            height={72}
            priority
            className="h-18 w-18 rounded-2xl shadow-[0_0_32px_rgba(56,189,248,0.35)] ring-1 ring-sky-400/30"
          />
          <h1 className="mt-5 text-lg font-semibold tracking-tight text-white">
            Hard Disk Clone Manager
          </h1>
          <p className="mt-1 text-sm text-slate-400">Enter the password to continue.</p>
        </div>

        {configured ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="relative block">
              <span className="sr-only">Password</span>
              <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password"
                autoComplete="current-password"
                autoFocus
                className="input-dark pl-9"
              />
            </label>

            {error && (
              <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300 ring-1 ring-red-500/20">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || !password}
              className="btn-primary w-full disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {busy ? "Checking..." : "Unlock"}
            </button>
          </form>
        ) : (
          <p className="mt-6 rounded-lg bg-amber-400/10 px-3 py-2.5 text-sm text-amber-200 ring-1 ring-amber-400/20">
            No password is set up yet. Add <code className="font-semibold">APP_PASSWORD</code> to the
            environment variables, then reload this page.
          </p>
        )}
      </div>
    </main>
  );
}
