import { Suspense } from "react";
import { connection } from "next/server";
import LogoutButton from "./logout-button";
import CreateListForm from "@/components/lists/create-list-form";
import ListCard from "@/components/lists/list-card";
import { requireUser } from "@/lib/auth";
import { getMyLists } from "@/lib/lists";

async function DashboardContent() {
  await connection();
  const { user } = await requireUser();
  const result = await getMyLists();
  const listCount = "lists" in result ? result.lists.length : 0;
  const openCount = "lists" in result ? result.lists.reduce((sum, list) => sum + list.openCount, 0) : 0;

  return (
    <main className="relative isolate mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-12 pt-6 sm:px-6 sm:pt-10 lg:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-6 -z-10 h-72 w-72 rounded-full bg-amber-100/70 blur-3xl dark:bg-amber-950/20" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-64 -z-10 h-80 w-80 rounded-full bg-emerald-100/60 blur-3xl dark:bg-emerald-950/20" />

      <header className="flex items-center justify-between gap-4">
        <a href="/dashboard" className="inline-flex items-center gap-2.5 text-sm font-bold tracking-wide text-stone-800 dark:text-stone-100">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-900 text-lg text-amber-200 shadow-sm dark:bg-emerald-400 dark:text-emerald-950">✳</span>
          little by little
        </a>
        <div className="flex items-center gap-3">
          <span className="hidden max-w-48 truncate text-sm text-stone-500 sm:block dark:text-stone-400">{user.email}</span>
          <LogoutButton />
        </div>
      </header>

      <section className="mt-10 overflow-hidden rounded-[2rem] bg-[#213d35] px-6 py-8 text-white shadow-[0_24px_60px_-42px_rgba(16,48,37,0.65)] sm:px-9 sm:py-10">
        <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200">Your day, at your pace</p>
            <h1 className="mt-3 max-w-xl font-serif text-3xl font-medium leading-tight tracking-tight sm:text-4xl">A little progress goes a long way.</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">Keep the things on your mind somewhere you can see them, then take them one at a time.</p>
          </div>
          <div className="flex gap-3">
            <div className="min-w-24 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-2xl font-semibold tabular-nums">{listCount}</p>
              <p className="mt-1 text-xs text-white/65">{listCount === 1 ? "list" : "lists"}</p>
            </div>
            <div className="min-w-24 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-2xl font-semibold tabular-nums">{openCount}</p>
              <p className="mt-1 text-xs text-white/65">open tasks</p>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="mt-8 flex items-center gap-2 text-xs font-medium text-amber-100/75">
          <span className="h-px w-8 bg-amber-300/60" /> Make a plan. Find your next step.
        </div>
      </section>

      <section className="mt-8" aria-labelledby="lists-heading">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800/70 dark:text-amber-300/70">Your spaces</p>
            <h2 id="lists-heading" className="mt-1 font-serif text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">Your lists</h2>
          </div>
          <span className="pb-1 text-xs text-stone-500 dark:text-stone-400">{listCount === 0 ? "Start with one" : `${listCount} ${listCount === 1 ? "list" : "lists"}`}</span>
        </div>

        <CreateListForm />

        {"error" in result ? (
          <div role="alert" className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">
            <p className="font-semibold">Your lists couldn’t load.</p>
            <p className="mt-1">Check your connection and refresh the page. If the database is not set up yet, ask your team to run <code className="rounded bg-red-100 px-1 dark:bg-red-900/50">supabase/schema.sql</code>.</p>
          </div>
        ) : result.lists.length === 0 ? (
          <div className="mt-5 grid min-h-64 place-items-center rounded-3xl border border-dashed border-amber-300/70 bg-amber-50/40 px-6 py-10 text-center dark:border-amber-900/60 dark:bg-amber-950/10">
            <div className="max-w-sm">
              <svg aria-hidden="true" viewBox="0 0 120 100" className="mx-auto mb-4 h-24 w-28">
                <ellipse cx="60" cy="84" rx="43" ry="8" fill="#f3e8d1" />
                <path d="M32 22h56a7 7 0 0 1 7 7v49a7 7 0 0 1-7 7H32a7 7 0 0 1-7-7V29a7 7 0 0 1 7-7Z" fill="#fffaf0" stroke="#d6c4a6" strokeWidth="2" />
                <path d="M43 40h35M43 54h23" stroke="#c9b99d" strokeWidth="4" strokeLinecap="round" />
                <path d="m68 67 6 6 13-15" fill="none" stroke="#d97706" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h3 className="font-serif text-xl font-semibold text-stone-800 dark:text-stone-100">Give an idea a place to land.</h3>
              <p className="mt-2 text-sm leading-6 text-stone-500 dark:text-stone-400">Create your first list above. It can be for groceries, plans, or anything you want to remember.</p>
            </div>
          </div>
        ) : (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {result.lists.map((list) => <li key={list.id}><ListCard list={list} /></li>)}
          </ul>
        )}
      </section>
    </main>
  );
}

function DashboardLoading() {
  return (
    <main className="mx-auto w-full max-w-5xl animate-pulse motion-reduce:animate-none px-4 py-8 sm:px-6" aria-label="Loading your dashboard">
      <div className="h-10 w-full rounded-xl bg-stone-200 dark:bg-zinc-800" />
      <div className="mt-8 h-52 rounded-[2rem] bg-stone-200 dark:bg-zinc-800" />
      <div className="mt-8 h-28 rounded-2xl bg-stone-100 dark:bg-zinc-900" />
      <div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="h-32 rounded-2xl bg-stone-100 dark:bg-zinc-900" /><div className="h-32 rounded-2xl bg-stone-100 dark:bg-zinc-900" /></div>
      <span className="sr-only">Loading your lists…</span>
    </main>
  );
}

export default function DashboardPage() {
  return <Suspense fallback={<DashboardLoading />}><DashboardContent /></Suspense>;
}
