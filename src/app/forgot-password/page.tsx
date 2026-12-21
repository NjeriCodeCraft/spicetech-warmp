"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  async function handleReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setMessageIsError(false);
    if (!email.trim()) {
      setMessageIsError(true);
      setMessage("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (error) {
        setMessageIsError(true);
        setMessage(error.message);
        return;
      }
      setMessage("If an account exists for this email, a password reset link will be sent.");
    } catch {
      setMessageIsError(true);
      setMessage("We couldn’t send the reset link right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f5ee] px-4 py-10 text-stone-900 sm:px-6 dark:bg-[#141614] dark:text-stone-100">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-28 -z-10 h-96 w-96 rounded-full bg-amber-200/60 blur-3xl dark:bg-amber-900/20" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-28 -z-10 h-[28rem] w-[28rem] rounded-full bg-emerald-100/70 blur-3xl dark:bg-emerald-950/30" />
      <section className="w-full max-w-xl rounded-[2rem] border border-white/80 bg-white/80 px-6 py-8 shadow-[0_30px_100px_-55px_rgba(68,48,20,0.5)] backdrop-blur-xl sm:px-10 sm:py-12 dark:border-white/10 dark:bg-zinc-900/80">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-300"><span className="text-lg text-amber-700">✳</span> little by little</Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-amber-800 dark:text-amber-300">Account help</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Let’s get you back in.</h1>
        <p className="mt-3 text-sm leading-6 text-stone-500 dark:text-stone-400">Add the email address connected to your account and we’ll send a reset link if we find a match.</p>

        <form onSubmit={handleReset} className="mt-8 space-y-5">
          <div>
            <label htmlFor="forgot-email" className="mb-2 block text-sm font-medium">Email address</label>
            <input id="forgot-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" className="min-h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-sm outline-none transition placeholder:text-stone-400 focus:border-amber-600 focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-700 dark:bg-zinc-950" required />
          </div>
          {message ? <p role={messageIsError ? "alert" : "status"} aria-live="polite" className={`rounded-xl border px-4 py-3 text-sm leading-5 ${messageIsError ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200" : "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"}`}>{message}</p> : null}
          <button type="submit" disabled={loading} className="min-h-12 w-full rounded-xl bg-emerald-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/25 disabled:cursor-wait disabled:opacity-60 motion-reduce:transform-none motion-reduce:transition-none dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300">{loading ? "Sending link…" : "Send reset link"}</button>
        </form>
        <p className="mt-7 border-t border-stone-200 pt-6 text-center text-sm text-stone-600 dark:border-zinc-800 dark:text-stone-400">Remember your password? <Link href="/login" className="font-semibold text-emerald-900 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-700 dark:text-emerald-300">Sign in</Link></p>
      </section>
    </main>
  );
}
