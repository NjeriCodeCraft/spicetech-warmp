export type ItemFilter = "all" | "open" | "done";

export default function FilterTabs({
  value,
  onChange,
  counts,
}: {
  value: ItemFilter;
  onChange: (filter: ItemFilter) => void;
  counts: Record<ItemFilter, number>;
}) {
  const options: { id: ItemFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "open", label: "To do" },
    { id: "done", label: "Done" },
  ];

  return (
    <div role="tablist" aria-label="Filter items" className="inline-flex rounded-xl border border-stone-200/80 bg-stone-100/75 p-1 dark:border-zinc-800 dark:bg-zinc-900">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="tab"
          aria-selected={value === option.id}
          onClick={() => onChange(option.id)}
          className={`min-h-10 rounded-lg px-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${value === option.id ? "bg-white text-stone-900 shadow-sm dark:bg-zinc-700 dark:text-white" : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white"}`}
        >
          {option.label}<span className="ml-1.5 text-xs opacity-60">{counts[option.id]}</span>
        </button>
      ))}
    </div>
  );
}
