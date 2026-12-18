// Small total chip (Total HDD/SSD, Total Clones) on the dark drives row.
// Pass `onClick` to make it clickable, and `selected` to highlight it.
export default function DashboardCard({ icon: Icon, label, value, tone = "dark", selected, onClick }) {
  const colors =
    tone === "blue"
      ? "bg-linear-to-br from-blue-600 to-sky-500 text-white shadow-[0_8px_24px_-10px_rgba(56,189,248,0.8)]"
      : "bg-white/[0.06] text-white ring-1 ring-white/10";
  const className = `shrink-0 rounded-xl px-3.5 py-2 text-left leading-tight transition ${colors} ${
    selected ? "ring-2 ring-sky-300 ring-offset-2 ring-offset-navy-900" : ""
  }`;

  const content = (
    <>
      <span className="block text-lg font-semibold tabular-nums">{value}</span>
      <span
        className={`flex items-center gap-1 text-xs whitespace-nowrap ${
          tone === "blue" ? "text-white/80" : "text-slate-400"
        }`}
      >
        <Icon className={`h-3.5 w-3.5 ${tone === "blue" ? "text-white" : "text-sky-300"}`} />
        {label}
      </span>
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={selected} className={className}>
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}
