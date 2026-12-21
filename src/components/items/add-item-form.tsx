"use client";

import { useRef, useState } from "react";

export default function AddItemForm({
  onAdd,
  pending,
}: {
  onAdd: (text: string) => Promise<boolean>;
  pending: boolean;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = text.trim();
    if (!value) {
      setError("Item text is required.");
      inputRef.current?.focus();
      return;
    }
    if (value.length > 280) {
      setError("Item text must be 280 characters or fewer.");
      return;
    }

    setError("");
    if (await onAdd(value)) {
      setText("");
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-amber-200/70 bg-white/85 p-3 shadow-[0_10px_35px_-24px_rgba(120,53,15,0.38)] backdrop-blur sm:p-4 dark:border-amber-900/50 dark:bg-zinc-900/80">
      <label htmlFor="new-item" className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400">
        Add to your list
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          ref={inputRef}
          id="new-item"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="What would you like to get done?"
          maxLength={280}
          autoComplete="off"
          className="min-h-12 min-w-0 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-4 text-[15px] text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-stone-100 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
          aria-describedby={error ? "new-item-error" : undefined}
        />
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 rounded-xl bg-amber-700 px-5 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-amber-800 hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500/30 disabled:cursor-wait disabled:opacity-60 motion-reduce:transform-none motion-reduce:transition-none dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400"
        >
          {pending ? "Adding…" : "Add item"}
        </button>
      </div>
      {error ? <p id="new-item-error" role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{error}</p> : null}
    </form>
  );
}
