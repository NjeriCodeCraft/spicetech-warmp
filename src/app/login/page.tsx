"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!email.trim() || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        setMessage("That email and password combination didn’t work. Please try again.");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setMessage("We couldn’t sign you in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f5ee] px-4 py-10 text-stone-900 sm:px-6 dark:bg-[#141614] dark:text-stone-100">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-28 -z-10 h-96 w-96 rounded-full bg-amber-200/60 blur-3xl dark:bg-amber-900/20" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-28 -z-10 h-[28rem] w-[28rem] rounded-full bg-emerald-100/70 blur-3xl dark:bg-emerald-950/30" />

      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/80 bg-white/75 shadow-[0_30px_100px_-55px_rgba(68,48,20,0.5)] backdrop-blur-xl sm:grid-cols-[0.9fr_1.1fr] dark:border-white/10 dark:bg-zinc-900/75">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#213d35] p-10 text-white sm:flex lg:p-12">
          <div aria-hidden="true" className="absolute -bottom-16 -right-16 h-64 w-64 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -bottom-8 -right-8 h-48 w-48 rounded-full border border-white/10" />
          <Link href="/" className="relative flex items-center gap-3 text-sm font-semibold tracking-wide text-white/90">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-300 text-lg text-emerald-950">✳</span>
            little by little
          </Link>
          <div className="relative py-10">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-200">Welcome back</p>
            <h1 className="mt-5 max-w-sm font-serif text-4xl font-medium leading-tight tracking-tight lg:text-5xl">Pick up where you left off.</h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/70">Your plans are right where you left them. Come back to the next small step.</p>
          </div>
          <p className="relative text-xs text-white/55">A gentle nudge for your everyday.</p>
        </aside>

        <section className="px-6 py-8 sm:px-10 sm:py-12 lg:px-14">
          <div className="mx-auto max-w-md">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-900 sm:hidden dark:text-emerald-300"><span className="text-lg text-amber-700">✳</span> little by little</Link>
            <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-amber-800 sm:mt-0 dark:text-amber-300">Your lists are waiting</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back</h1>
            <p className="mt-3 text-sm leading-6 text-stone-500 dark:text-stone-400">Sign in and carry on at your own pace.</p>

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <div>
                <label htmlFor="login-email" className="mb-2 block text-sm font-medium">Email address</label>
                <input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" className="min-h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-sm outline-none transition placeholder:text-stone-400 focus:border-amber-600 focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-700 dark:bg-zinc-950" required />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="login-password" className="text-sm font-medium">Password</label>
                  <Link href="/forgot-password" className="text-xs font-semibold text-emerald-900 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-700 focus-visible:rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/20 dark:text-emerald-300 dark:hover:text-emerald-200">Forgot password?</Link>
                </div>
                <div className="relative">
                  <input id="login-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" className="min-h-12 w-full rounded-xl border border-stone-200 bg-white px-4 pr-20 text-sm outline-none transition placeholder:text-stone-400 focus:border-amber-600 focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-700 dark:bg-zinc-950" required />
                  <button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-2 my-1 min-w-14 rounded-lg px-2 text-xs font-semibold text-stone-500 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-stone-400 dark:hover:bg-zinc-800">{showPassword ? "Hide" : "Show"}</button>
                </div>
              </div>

              {message ? <p role="alert" aria-live="polite" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">{message}</p> : null}

              <button type="submit" disabled={loading} className="min-h-12 w-full rounded-xl bg-emerald-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/25 disabled:cursor-wait disabled:opacity-60 motion-reduce:transform-none motion-reduce:transition-none dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300">
                {loading ? "Signing you in…" : "Sign in"}
              </button>
            </form>

            <p className="mt-7 border-t border-stone-200 pt-6 text-center text-sm text-stone-600 dark:border-zinc-800 dark:text-stone-400">
              New here? <Link href="/signup" className="font-semibold text-emerald-900 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-700 focus-visible:rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/20 dark:text-emerald-300 dark:hover:text-emerald-200">Create an account</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
