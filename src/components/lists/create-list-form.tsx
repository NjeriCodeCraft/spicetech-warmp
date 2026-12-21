"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createList } from "@/app/actions/lists";

export default function CreateListForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await createList(name);
      if (result.error) {
        setError(result.error);
        return;
      }
      setName("");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-amber-200/70 bg-white/85 p-3 shadow-[0_10px_35px_-24px_rgba(120,53,15,0.38)] backdrop-blur sm:p-4 dark:border-amber-900/50 dark:bg-zinc-900/80">
      <label htmlFor="list-name" className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400">Make a new list</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="list-name" name="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="What’s on your mind?" maxLength={80} className="min-h-12 min-w-0 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-4 text-sm outline-none transition placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-amber-400" required />
        <button type="submit" disabled={pending} className="min-h-12 rounded-xl bg-amber-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-amber-800 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500/30 disabled:cursor-wait disabled:opacity-60 motion-reduce:transform-none motion-reduce:transition-none dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400">{pending ? "Creating…" : "Create list"}</button>
      </div>
      {error ? <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{error}</p> : null}
    </form>
  );
}
