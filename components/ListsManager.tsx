// components/ListsManager.tsx
"use client";

import { useState, FormEvent } from "react";
import type { TodoListDTO } from "@/lib/lists-auth";

interface ListsManagerProps {
    initialLists: TodoListDTO[];
    selectedListId?: string | null;
    onSelectList?: (listId: string) => void;
}

export function ListsManager({
                                 initialLists,
                                 selectedListId,
                                 onSelectList,
                             }: ListsManagerProps) {
    const [lists, setLists] = useState<TodoListDTO[]>(initialLists);
    const [newName, setNewName] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState("");
    const [pendingDelete, setPendingDelete] = useState<TodoListDTO | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function handleCreate(e: FormEvent) {
        e.preventDefault();
        setError(null);
        const trimmed = newName.trim();
        if (!trimmed) return setError("Please enter a list name.");

        setBusy(true);
        try {
            const res = await fetch("/api/lists", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: trimmed }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Could not create list");

            setLists((prev) => [data, ...prev]);
            setNewName("");
            onSelectList?.(data.id);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unexpected error");
        } finally {
            setBusy(false);
        }
    }

    async function handleRename(listId: string) {
        setError(null);
        const trimmed = editingName.trim();
        if (!trimmed) return setError("List name cannot be empty.");

        setBusy(true);
        try {
            const res = await fetch(`/api/lists/${listId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: trimmed }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Could not rename list");

            setLists((prev) =>
                prev.map((l) => (l.id === listId ? { ...l, name: data.name } : l))
            );
            setEditingId(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unexpected error");
        } finally {
            setBusy(false);
        }
    }

    async function confirmDelete() {
        if (!pendingDelete) return;
        setError(null);
        setBusy(true);
        try {
            const res = await fetch(`/api/lists/${pendingDelete.id}`, {
                method: "DELETE",
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Could not delete list");

            setLists((prev) => prev.filter((l) => l.id !== pendingDelete.id));
            setPendingDelete(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unexpected error");
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="w-full max-w-md space-y-4">
            <form onSubmit={handleCreate} className="flex gap-2">
                <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="New list name..."
                    className="flex-1 rounded border px-3 py-2 text-sm"
                    disabled={busy}
                />
                <button
                    type="submit"
                    disabled={busy}
                    className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                    Add List
                </button>
            </form>

            {error && (
                <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">
                    {error}
                </p>
            )}

            <ul className="divide-y rounded border">
                {lists.map((list) => (
                    <li
                        key={list.id}
                        className={`flex items-center justify-between gap-2 p-3 ${
                            selectedListId === list.id ? "bg-gray-100" : ""
                        }`}
                    >
                        {editingId === list.id ? (
                            <div className="flex flex-1 gap-2">
                                <input
                                    type="text"
                                    value={editingName}
                                    onChange={(e) => setEditingName(e.target.value)}
                                    className="flex-1 rounded border px-2 py-1 text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={() => handleRename(list.id)}
                                    className="rounded bg-black px-2.5 py-1 text-xs text-white"
                                >
                                    Save
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    className="rounded border px-2.5 py-1 text-xs"
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={() => onSelectList?.(list.id)}
                                    className="flex flex-1 items-center justify-between text-left"
                                >
                                    <span className="font-medium">{list.name}</span>
                                    <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs">
                    {list.open_count} open
                  </span>
                                </button>
                                <div className="flex gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingId(list.id);
                                            setEditingName(list.name);
                                        }}
                                        className="rounded border px-2 py-1 text-xs"
                                    >
                                        Rename
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPendingDelete(list)}
                                        className="rounded border border-red-300 px-2 py-1 text-xs text-red-700"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </>
                        )}
                    </li>
                ))}
            </ul>

            {pendingDelete && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 flex items-center justify-center bg-black/40 p-4"
                >
                    <div className="w-full max-w-sm space-y-4 rounded bg-white p-5 shadow-lg">
                        <h2 className="text-base font-semibold">Delete &ldquo;{pendingDelete.name}&rdquo;?</h2>
                        <p className="text-sm text-gray-600">
                            This permanently removes the list and all of its items.
                        </p>
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setPendingDelete(null)}
                                className="rounded border px-3 py-1.5 text-sm"
                                disabled={busy}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
                                className="rounded bg-red-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
                                disabled={busy}
                            >
                                Confirm Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}