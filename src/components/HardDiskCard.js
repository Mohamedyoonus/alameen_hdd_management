// Small drive chip on the dark drives row: name, storage and clone count.
// Click to see its clones.
export default function HardDiskCard({ drive, count, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(drive.id)}
      aria-pressed={selected}
      title={`${drive.name} · ${drive.storage} · ${count} ${count === 1 ? "clone" : "clones"}`}
      className={`flex flex-auto shrink-0 items-center justify-between gap-3 rounded-xl px-3 py-2 text-left leading-tight transition ${
        selected
          ? "bg-sky-400/15 ring-2 ring-sky-400 shadow-[0_0_20px_-4px_rgba(56,189,248,0.6)]"
          : "bg-white/[0.04] ring-1 ring-white/10 hover:bg-white/[0.08] hover:ring-sky-400/40"
      }`}
    >
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-white">{drive.name}</span>
        <span className={`block truncate text-xs ${selected ? "text-sky-200" : "text-slate-400"}`}>
          {drive.storage}
        </span>
      </span>
      <span
        className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums ${
          selected ? "bg-sky-400 text-navy-950" : "bg-white/10 text-slate-200"
        }`}
      >
        {count}
      </span>
    </button>
  );
}
