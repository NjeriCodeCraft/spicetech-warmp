import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import ItemsPanel from "@/components/items/items-panel";
import { getItemsForList } from "@/lib/items";
import { getOwnedList } from "@/lib/lists";

async function ListDetail({ params }: { params: Promise<{ listId: string }> }) {
  await connection();
  const { listId } = await params;
  const result = await getOwnedList(listId);

  if ("error" in result && result.error === "missing") notFound();
  if ("error" in result) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">
          Could not open this list. Check your connection and try again.
          {"message" in result ? <span className="block pt-1 text-xs opacity-70">{result.message}</span> : null}
        </div>
      </main>
    );
  }

  const itemsResult = await getItemsForList(listId);
  if ("error" in itemsResult && itemsResult.error === "missing") notFound();
  if ("error" in itemsResult) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">
          Could not load items. Refresh the page to try again.
          <span className="block pt-1 text-xs opacity-70">{itemsResult.message}</span>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-7 sm:px-6 sm:py-10">
      <header>
        <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-stone-500 transition hover:bg-amber-50 hover:text-amber-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500/20 dark:text-stone-400 dark:hover:bg-zinc-900 dark:hover:text-amber-300">
          <span aria-hidden="true">←</span> All lists
        </Link>
        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800/70 dark:text-amber-300/70">A little progress, every day</p>
            <h1 className="mt-2 break-words font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl dark:text-stone-100">{result.list.name}</h1>
          </div>
          <span className="mb-1 hidden rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 sm:inline-flex dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">Your focus space</span>
        </div>
      </header>
      <ItemsPanel listId={result.list.id} items={itemsResult.items} />
    </main>
  );
}

function ListLoading() {
  return (
    <main className="mx-auto w-full max-w-3xl animate-pulse motion-reduce:animate-none px-4 py-8 sm:px-6" aria-label="Loading list">
      <div className="h-4 w-20 rounded bg-stone-200 dark:bg-zinc-800" />
      <div className="mt-8 h-10 w-2/3 rounded-xl bg-stone-200 dark:bg-zinc-800" />
      <div className="mt-7 h-32 rounded-3xl bg-amber-50 dark:bg-zinc-900" />
      <div className="mt-5 h-20 rounded-2xl bg-stone-100 dark:bg-zinc-900" />
      <div className="mt-5 space-y-3"><div className="h-16 rounded-2xl bg-stone-100 dark:bg-zinc-900" /><div className="h-16 rounded-2xl bg-stone-100 dark:bg-zinc-900" /></div>
      <span className="sr-only">Loading your list…</span>
    </main>
  );
}

export default function ListPage({ params }: { params: Promise<{ listId: string }> }) {
  return <Suspense fallback={<ListLoading />}><ListDetail params={params} /></Suspense>;
}

