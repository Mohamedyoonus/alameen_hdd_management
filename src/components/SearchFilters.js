import { Search, X } from "lucide-react";

// Navbar filters: search clones by name, filter by laptop brand, filter by date.
// `brandOptions` is a list like [{ name: "Dell", count: 3 }, ...].
// On phones the search box always shows; brand/date only show when the ☰ menu is open.
export default function SearchFilters({
  search,
  onSearchChange,
  brand,
  brandOptions,
  onBrandChange,
  date,
  onDateChange,
  onClear,
  menuOpen,
}) {
  const hasFilters = search !== "" || brand !== "all" || date !== "";

  return (
    <div className="flex w-full flex-col gap-2 md:flex-row xl:justify-end">
      <label className="relative block md:flex-1 xl:max-w-xs">
        <span className="sr-only">Search clones</span>
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search laptop name or model..."
          className="input-dark pl-9"
        />
      </label>

      <div id="menu-filters" className={`${menuOpen ? "flex" : "hidden"} gap-2 md:flex`}>
        <label className="min-w-0 flex-1 md:w-40 md:flex-none">
          <span className="sr-only">Filter by laptop brand</span>
          <select
            value={brand}
            onChange={(event) => onBrandChange(event.target.value)}
            className="input-dark"
          >
            <option value="all">All brands</option>
            {brandOptions.map((option) => (
              <option key={option.name} value={option.name}>
                {option.name} ({option.count})
              </option>
            ))}
          </select>
        </label>

        <label className="min-w-0 flex-1 md:w-40 md:flex-none">
          <span className="sr-only">Filter by clone date</span>
          <input
            type="date"
            value={date}
            onChange={(event) => onDateChange(event.target.value)}
            className="input-dark"
          />
        </label>

        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="btn-dark px-3"
            aria-label="Clear filters"
            title="Clear filters"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
