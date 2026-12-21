"use client";

import { useState } from "react";
import type { TodoItem } from "@/lib/types";

export default function ItemRow({
  item,
  pending,
  onToggle,
  onUpdate,
  onDelete,
}: {
  item: TodoItem;
  pending: boolean;
  onToggle: (id: string, done: boolean) => Promise<boolean>;
  onUpdate: (id: string, text: string) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(item.text);


  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await onUpdate(item.id, text)) setEditing(false);
  }

  function cancel() {
    setText(item.text);
    setEditing(false);
  }

  return (
    <li className={`group rounded-2xl border transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-20px_rgba(68,64,60,0.4)] motion-reduce:transform-none motion-reduce:transition-none ${item.done ? "border-stone-200/80 bg-stone-100/75 dark:border-zinc-800 dark:bg-zinc-900/65" : "border-white/80 bg-white/85 shadow-[0_8px_24px_-20px_rgba(120,53,15,0.32)] dark:border-zinc-800 dark:bg-zinc-900/85"}`}>
      <div className="flex min-h-[68px] items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4">
        <button
          type="button"
          role="checkbox"
          aria-checked={item.done}
          aria-label={item.done ? `Mark ${item.text} as open` : `Mark ${item.text} as done`}
          disabled={pending}
          onClick={() => void onToggle(item.id, !item.done)}
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500/25 disabled:opacity-50 motion-reduce:transition-none ${item.done ? "bg-emerald-600 text-white shadow-[0_4px_12px_-5px_rgba(5,150,105,0.8)] hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950" : "border-2 border-stone-300 bg-white text-transparent hover:scale-105 hover:border-amber-600 dark:border-zinc-600 dark:bg-zinc-950 dark:hover:border-amber-400"}`}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={`h-5 w-5 transition duration-200 motion-reduce:transition-none ${item.done ? "scale-100" : "scale-50"}`}>
            <path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {editing ? (
          <form onSubmit={save} className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <input
              autoFocus
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") cancel();
              }}
              maxLength={280}
              aria-label="Edit item text"
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-amber-400 bg-white px-3 text-sm text-stone-900 outline-none ring-4 ring-amber-500/10 dark:bg-zinc-950 dark:text-stone-100"
            />
            <div className="flex gap-2">
              <button type="submit" disabled={pending} className="min-h-11 rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white hover:bg-stone-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500/25 disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900">Save</button>
              <button type="button" disabled={pending} onClick={cancel} className="min-h-11 rounded-xl border border-stone-200 px-4 text-sm font-medium hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500/25 dark:border-zinc-700 dark:hover:bg-zinc-800">Cancel</button>
            </div>
          </form>
        ) : (
          <span className={`min-w-0 flex-1 break-words text-[15px] leading-6 transition-colors ${item.done ? "text-stone-400 line-through decoration-2 dark:text-zinc-500" : "text-stone-800 dark:text-stone-100"}`}>
            {item.text}
          </span>
        )}

        {!editing ? (
          <div className="flex shrink-0 gap-1 sm:gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => setEditing(true)}
              aria-label={`Edit ${item.text}`}
              className="grid h-11 w-11 place-items-center rounded-xl text-stone-500 transition hover:bg-amber-50 hover:text-amber-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500/25 disabled:opacity-50 dark:text-stone-400 dark:hover:bg-amber-950/50 dark:hover:text-amber-300"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => { if (window.confirm(`Delete “${item.text}”?`)) void onDelete(item.id); }}
              aria-label={`Delete ${item.text}`}
              className="grid h-11 w-11 place-items-center rounded-xl text-stone-400 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/20 disabled:opacity-50 dark:hover:bg-red-950/40 dark:hover:text-red-300"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        ) : null}
      </div>
    </li>
  );
}



