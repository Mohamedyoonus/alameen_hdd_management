import { Suspense } from "react";
import Image from "next/image";
import { connection } from "next/server";
import CloneManager from "@/components/CloneManager";
import DatabaseNotice from "@/components/DatabaseNotice";
import LoginScreen from "@/components/LoginScreen";
import { isLoggedIn, isPasswordConfigured } from "@/lib/auth";
import { loadData } from "@/lib/db";

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <AppWithData />
    </Suspense>
  );
}

// Checks the password, then reads fresh drives and clones from the database on every visit.
async function AppWithData() {
  await connection();

  if (!(await isLoggedIn())) {
    return <LoginScreen configured={isPasswordConfigured()} />;
  }

  const result = await loadData();

  if (result.error) {
    return <DatabaseNotice error={result.error} />;
  }

  return <CloneManager initialDrives={result.drives} initialClones={result.clones} />;
}

function LoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <Image
        src="/logo.png"
        alt=""
        width={56}
        height={56}
        priority
        className="h-14 w-14 animate-pulse rounded-xl shadow-sm"
      />
      <p className="text-sm text-slate-500">Loading clone records...</p>
    </div>
  );
}
