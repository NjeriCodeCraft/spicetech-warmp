export default function EmptyState({ filter }: { filter: "all" | "open" | "done" }) {
  const title = filter === "done" ? "Nothing checked off yet" : filter === "open" ? "All clear for now" : "A little room for what matters";
  const message = filter === "done" ? "Finished tasks will gather here." : filter === "open" ? "You’ve taken care of everything on this list." : "Add one small thing and build some momentum.";

  return (
    <div className="grid min-h-64 place-items-center rounded-3xl border border-dashed border-amber-300/70 bg-amber-50/40 px-5 py-10 text-center dark:border-amber-900/60 dark:bg-amber-950/10">
      <div className="max-w-xs">
        <svg aria-hidden="true" viewBox="0 0 120 100" className="mx-auto mb-4 h-24 w-28">
          <ellipse cx="60" cy="84" rx="43" ry="8" fill="#f3e8d1" />
          <path d="M32 22h56a7 7 0 0 1 7 7v49a7 7 0 0 1-7 7H32a7 7 0 0 1-7-7V29a7 7 0 0 1 7-7Z" fill="#fffaf0" stroke="#d6c4a6" strokeWidth="2" />
          <path d="M43 40h35M43 54h23" stroke="#c9b99d" strokeWidth="4" strokeLinecap="round" />
          <path d="m68 67 6 6 13-15" fill="none" stroke="#d97706" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 38v-7m-3.5 3.5h7M100 18v-6m-3 3h6" stroke="#e4a23a" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <h3 className="font-serif text-xl font-semibold tracking-tight text-stone-800 dark:text-stone-100">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-stone-500 dark:text-stone-400">{message}</p>
      </div>
    </div>
  );
}
