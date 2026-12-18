import Image from "next/image";
import { Menu, X } from "lucide-react";

// Top navbar: logo + app name, search/filters and the add buttons.
// Desktop: one line. Tablet: name + buttons, then search and filters.
// Phone: name + ☰ button, then search. Filters and add buttons open from the ☰ menu.
export default function Header({ filters, actions, menuOpen, onToggleMenu, filtersActive }) {
  return (
    <header className="border-b border-white/5 bg-navy-950 md:shrink-0">
      <div className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8 xl:grid-cols-[auto_1fr_auto] xl:gap-5">
        {/* Logo + name */}
        <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-3">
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

        {/* ☰ menu button (phones only). The dot means a brand/date filter is on. */}
        <button
          type="button"
          onClick={onToggleMenu}
          aria-expanded={menuOpen}
          aria-controls="menu-filters menu-actions"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="btn-dark relative col-start-2 row-start-1 px-3 md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          {filtersActive && !menuOpen && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-sky-400" />
          )}
        </button>

        {/* Search + filters */}
        <div className="col-span-2 row-start-2 xl:col-span-1 xl:col-start-2 xl:row-start-1">
          {filters}
        </div>

        {/* Add buttons: inside the ☰ menu on phones, top right on tablet, right side on desktop */}
        <div
          id="menu-actions"
          className={`col-span-2 row-start-3 md:col-span-1 md:col-start-2 md:row-start-1 md:block xl:col-start-3 ${
            menuOpen ? "block" : "hidden"
          }`}
        >
          {actions}
        </div>
      </div>
    </header>
  );
}
