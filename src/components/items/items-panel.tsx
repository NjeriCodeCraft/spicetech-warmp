"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addItem, deleteItem, toggleItem, updateItemText } from "@/app/actions/items";
import type { ActionResult, TodoItem } from "@/lib/types";
import AddItemForm from "@/components/items/add-item-form";
import EmptyState from "@/components/items/empty-state";
import FilterTabs, { type ItemFilter } from "@/components/items/filter-tabs";
import ItemRow from "@/components/items/item-row";
import ProgressRing from "@/components/items/progress-ring";
import Toast, { type ToastMessage } from "@/components/items/toast";

type OptimisticChange =
  | { type: "add"; item: TodoItem }
  | { type: "toggle"; id: string; done: boolean }
  | { type: "update"; id: string; text: string }
  | { type: "delete"; id: string };

function applyChange(items: TodoItem[], change: OptimisticChange): TodoItem[] {
  let next: TodoItem[];
  switch (change.type) {
    case "add":
      next = [...items, change.item];
      break;
    case "toggle":
      next = items.map((item) => item.id === change.id ? { ...item, done: change.done } : item);
      break;
    case "update":
      next = items.map((item) => item.id === change.id ? { ...item, text: change.text } : item);
      break;
    case "delete":
      next = items.filter((item) => item.id !== change.id);
      break;
  }
  return next.sort((a, b) => Number(a.done) - Number(b.done));
}

export default function ItemsPanel({ listId, items }: { listId: string; items: TodoItem[] }) {
  const router = useRouter();
  const [visibleItems, applyOptimistic] = useOptimistic(items, applyChange);
  const [pending, startTransition] = useTransition();
  const [filter, setFilter] = useState<ItemFilter>("all");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [toastId, setToastId] = useState(0);
  const openCount = visibleItems.filter((item) => !item.done).length;
  const doneCount = visibleItems.length - openCount;
  const counts: Record<ItemFilter, number> = { all: visibleItems.length, open: openCount, done: doneCount };
  const shownItems = visibleItems.filter((item) => filter === "all" || (filter === "done" ? item.done : !item.done));
  const allDone = visibleItems.length > 0 && openCount === 0;

  function notify(tone: ToastMessage["tone"], message: string) {
    const id = toastId + 1;
    setToastId(id);
    setToast({ id, tone, message });
    window.setTimeout(() => setToast((current) => current?.id === id ? null : current), 2800);
  }

  function mutate(change: OptimisticChange, action: () => Promise<ActionResult>, success: string): Promise<boolean> {
    return new Promise((resolve) => {
      startTransition(async () => {
        applyOptimistic(change);
        const result = await action();
        if (result.error) {
          notify("error", result.error);
          resolve(false);
          return;
        }
        router.refresh();
        notify("success", success);
        resolve(true);
      });
    });
  }

  function add(text: string) {
    const tempItem: TodoItem = { id: `optimistic-${Date.now()}`, listId, text, done: false };
    return mutate({ type: "add", item: tempItem }, () => addItem(listId, text), "Added to your list");
  }

  function toggle(id: string, done: boolean) {
    return mutate({ type: "toggle", id, done }, () => toggleItem(id, done), done ? "Item completed" : "Item reopened");
  }

  function update(id: string, text: string) {
    return mutate({ type: "update", id, text }, () => updateItemText(id, text), "Item updated");
  }

  function remove(id: string) {
    return mutate({ type: "delete", id }, () => deleteItem(id), "Item deleted");
  }

  return (
    <section className="space-y-5" aria-label="Items">
      <div className="overflow-hidden rounded-3xl border border-amber-100 bg-gradient-to-br from-[#fffaf0] via-white to-[#f2f7ef] p-4 shadow-[0_20px_60px_-44px_rgba(120,53,15,0.45)] sm:p-6 dark:border-zinc-800 dark:from-zinc-900 dark:via-zinc-900 dark:to-emerald-950/30">
        <div className="flex items-center gap-4">
          <ProgressRing done={doneCount} total={visibleItems.length} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800/70 dark:text-amber-300/70">Your progress</p>
            <h2 className="mt-1 font-serif text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
              {allDone ? "Beautifully done." : visibleItems.length === 0 ? "Start with one thing." : "One thing at a time."}
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{openCount} open · {doneCount} done</p>
          </div>
          {allDone ? <span aria-hidden="true" className="hidden text-3xl sm:block">✦</span> : null}
        </div>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-amber-100 dark:bg-zinc-800" aria-hidden="true">
          <div className="h-full rounded-full bg-gradient-to-r from-amber-600 to-emerald-500 transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${visibleItems.length === 0 ? 0 : Math.round(doneCount / visibleItems.length * 100)}%` }} />
        </div>
        {allDone ? <p className="mt-3 text-sm font-medium text-emerald-800 dark:text-emerald-300" role="status">Everything is checked off. Take a moment to enjoy that.</p> : null}
      </div>

      <AddItemForm onAdd={add} pending={pending} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-serif text-lg font-semibold text-stone-800 dark:text-stone-100">Your tasks</h2>
        <FilterTabs value={filter} onChange={setFilter} counts={counts} />
      </div>

      {shownItems.length === 0 ? (
        <EmptyState filter={filter} />
      ) : (
        <ul className="space-y-2.5" aria-label="To-do items">
          {shownItems.map((item) => (
            <ItemRow key={item.id} item={item} pending={pending} onToggle={toggle} onUpdate={update} onDelete={remove} />
          ))}
        </ul>
      )}
      <Toast toast={toast} />
    </section>
  );
}
