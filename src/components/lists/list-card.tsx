"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteList, renameList } from "@/app/actions/lists";
import type { TodoList } from "@/lib/types";

const accents = [
  "from-amber-100 to-orange-50 text-amber-900 dark:from-amber-950/60 dark:to-orange-950/20 dark:text-amber-200",
  "from-emerald-100 to-teal-50 text-emerald-900 dark:from-emerald-950/60 dark:to-teal-950/20 dark:text-emerald-200",
  "from-rose-100 to-pink-50 text-rose-900 dark:from-rose-950/60 dark:to-pink-950/20 dark:text-rose-200",
  "from-sky-100 to-blue-50 text-sky-900 dark:from-sky-950/60 dark:to-blue-950/20 dark:text-sky-200",
];

export default function ListCard({ list }: { list: TodoList }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(list.name);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const openLabel = list.openCount === 1 ? "1 open item" : `${list.openCount} open items`;
  const accent = accents[(list.name.length + list.id.charCodeAt(0)) % accents.length];

  function handleRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await renameList(list.id, name);
      if (result.error) {
        setError(result.error);
        return;
      }
      setEditing(false);
      router.refresh();
    });
  }

  function handleDelete() {
    setError("");
    startTransition(async () => {
      const result = await deleteList(list.id);
      if (result.error) {
        setError(result.error);
        setConfirmingDelete(false);
        return;
      }
      router.refresh();
    });
  }

  return (
    <article className="group h-full rounded-3xl border border-stone-200/80 bg-white/80 p-3 shadow-[0_12px_36px_-28px_rgba(68,64,60,0.35)] transition duration-200 hover:-translate-y-1 hover:border-amber-200 hover:shadow-[0_22px_45px_-30px_rgba(120,53,15,0.28)] motion-reduce:transform-none motion-reduce:transition-none dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-amber-900">
      {editing ? (
        <form onSubmit={handleRename} className="space-y-3 rounded-2xl bg-stone-50 p-4 dark:bg-zinc-950">
          <label htmlFor={`rename-${list.id}`} className="block text-sm font-semibold">Rename this list</label>
          <input id={`rename-${list.id}`} value={name} onChange={(event) => setName(event.target.value)} maxLength={80} className="min-h-12 w-full rounded-xl border border-stone-200 bg-white px-3 outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-700 dark:bg-zinc-900" required />
          <div className="flex gap-2">
            <button type="submit" disabled={pending} className="min-h-11 rounded-xl bg-emerald-900 px-4 text-sm font-semibold text-white disabled:opacity-50 dark:bg-emerald-400 dark:text-emerald-950">{pending ? "Saving…" : "Save name"}</button>
            <button type="button" onClick={() => { setName(list.name); setEditing(false); setError(""); }} className="min-h-11 rounded-xl border border-stone-200 px-4 text-sm font-medium hover:bg-white dark:border-zinc-700 dark:hover:bg-zinc-900">Cancel</button>
          </div>
        </form>
      ) : (
        <>
          <Link href={`/dashboard/lists/${list.id}`} className="block rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500/25">
            <div className={`grid h-24 place-items-center rounded-2xl bg-gradient-to-br ${accent}`}>
              <span aria-hidden="true" className="font-serif text-4xl opacity-80">{list.name.trim().charAt(0).toUpperCase()}</span>
            </div>
            <div className="px-2 pb-2 pt-4">
              <h3 className="truncate font-serif text-xl font-semibold tracking-tight text-stone-900 group-hover:text-emerald-900 dark:text-stone-100 dark:group-hover:text-emerald-300">{list.name}</h3>
              <div className="mt-2 flex items-center gap-2 text-sm text-stone-500 dark:text-stone-400">
                <span className={`h-2 w-2 rounded-full ${list.openCount === 0 ? "bg-emerald-500" : "bg-amber-500"}`} />
                {list.openCount === 0 ? "All clear" : openLabel}
              </div>
            </div>
          </Link>
          <div className="mt-2 flex items-center justify-between border-t border-stone-100 px-2 pt-2 dark:border-zinc-800">
            <Link href={`/dashboard/lists/${list.id}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-emerald-900 hover:text-emerald-700 focus-visible:rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/20 dark:text-emerald-300 dark:hover:text-emerald-200">Open list <span aria-hidden="true">→</span></Link>
            <div className="flex gap-1">
              <button type="button" onClick={() => { setName(list.name); setEditing(true); setError(""); }} aria-label={`Rename ${list.name}`} className="grid h-11 w-11 place-items-center rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500/20 dark:hover:bg-zinc-800 dark:hover:text-white">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              <button type="button" onClick={() => setConfirmingDelete(true)} aria-label={`Delete ${list.name}`} className="grid h-11 w-11 place-items-center rounded-xl text-stone-400 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/20 dark:hover:bg-red-950/30 dark:hover:text-red-300">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>
        </>
      )}

      {error ? <p role="alert" className="px-3 pb-2 text-sm text-red-700 dark:text-red-300">{error}</p> : null}
      {confirmingDelete ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/45 p-4 backdrop-blur-sm sm:items-center" onClick={() => { if (!pending) setConfirmingDelete(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby={`delete-${list.id}`} className="w-full max-w-sm rounded-3xl border border-white/70 bg-white p-6 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900" onClick={(event) => event.stopPropagation()}>
            <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300">!</span>
            <h3 id={`delete-${list.id}`} className="mt-4 font-serif text-xl font-semibold">Delete “{list.name}”?</h3>
            <p className="mt-2 text-sm leading-6 text-stone-500 dark:text-stone-400">This also removes every item in this list. This can’t be undone.</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmingDelete(false)} disabled={pending} className="min-h-11 rounded-xl border border-stone-200 px-4 text-sm font-medium disabled:opacity-50 dark:border-zinc-700">Keep list</button>
              <button type="button" onClick={handleDelete} disabled={pending} className="min-h-11 rounded-xl bg-red-700 px-4 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Deleting…" : "Delete list"}</button>
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
}
