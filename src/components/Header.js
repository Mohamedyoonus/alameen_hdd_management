import Image from "next/image";

// Top navbar: logo + app name, filters and the add buttons.
// Desktop: one line. Tablet: name + buttons, filters below. Phone: everything stacked.
export default function Header({ filters, actions }) {
  return (
    <header className="border-b border-white/5 bg-navy-950">
      <div className="mx-auto grid max-w-7xl gap-3 px-4 py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:px-6 lg:px-8 xl:grid-cols-[auto_1fr_auto] xl:gap-5">
        <div className="flex min-w-0 items-center gap-3">
          <Image
            src="/logo.png"
            alt="Logo"
            width={40}
            height={40}
            priority
            className="h-10 w-10 shrink-0 rounded-lg shadow-[0_0_18px_rgba(56,189,248,0.35)] ring-1 ring-sky-400/30"
          />
          <div className="min-w-0">
            <h1 className="truncate font-semibold tracking-tight text-white">
              Hard Disk Clone Manager
            </h1>
            <p className="truncate text-xs text-sky-200/60">HDD &amp; SSD clone records</p>
          </div>
        </div>

        <div className="sm:col-start-2 xl:col-start-3 xl:row-start-1">{actions}</div>

        <div className="sm:col-span-2 xl:col-span-1 xl:col-start-2 xl:row-start-1">{filters}</div>
      </div>
    </header>
  );
}
