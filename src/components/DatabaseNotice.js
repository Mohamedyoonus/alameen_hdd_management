import Image from "next/image";
import { TriangleAlert } from "lucide-react";

// Shown instead of the app when the database is not set up or cannot be reached.
// `error` is "not-configured" or the database error message.
export default function DatabaseNotice({ error }) {
  const notConfigured = error === "not-configured";

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <div className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Logo"
            width={48}
            height={48}
            priority
            className="h-12 w-12 rounded-xl shadow-sm"
          />
          <div>
            <h1 className="font-semibold tracking-tight text-slate-900">Hard Disk Clone Manager</h1>
            <p className="text-sm text-slate-500">HDD &amp; SSD clone records</p>
          </div>
        </div>

        {notConfigured ? (
          <>
            <h2 className="mt-6 font-semibold text-slate-900">Connect your Supabase database</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-600">
              <li>
                In Supabase, open <strong>SQL Editor</strong>, paste everything from{" "}
                <code className="rounded bg-slate-100 px-1">supabase/schema.sql</code> and click{" "}
                <strong>Run</strong>.
              </li>
              <li>
                Open <code className="rounded bg-slate-100 px-1">.env.local</code> in the project
                folder and paste your <strong>Project URL</strong> and <strong>Secret key</strong>.
              </li>
              <li>Save the file and reload this page.</li>
            </ol>
          </>
        ) : (
          <>
            <div className="mt-6 flex gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              <TriangleAlert className="h-5 w-5 shrink-0" />
              <div className="min-w-0">
                <p className="font-medium">Could not load data from the database.</p>
                <p className="mt-1 break-words">{error}</p>
              </div>
            </div>
            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
              <li>
                Check that you ran <code className="rounded bg-slate-100 px-1">supabase/schema.sql</code>{" "}
                in the Supabase SQL Editor.
              </li>
              <li>
                Check the URL and secret key in{" "}
                <code className="rounded bg-slate-100 px-1">.env.local</code>, then reload this page.
              </li>
            </ul>
          </>
        )}
      </div>
    </main>
  );
}
