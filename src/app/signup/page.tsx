"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const supabase = createClient();

  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setMessageIsError(false);

    if (!email.trim() || !password || !confirmPassword) {
      setMessageIsError(true);
      setMessage("Please complete every field.");
      return;
    }
    if (password.length < 6) {
      setMessageIsError(true);
      setMessage("Use at least 6 characters for your password.");
      return;
    }
    if (password !== confirmPassword) {
      setMessageIsError(true);
      setMessage("Those passwords don’t match yet.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({ email: email.trim(), password });
      if (error) {
        setMessageIsError(true);
        setMessage(error.message);
        return;
      }
      setMessage("If registration can proceed, check your email for a confirmation link.");
      setPassword("");
      setConfirmPassword("");
    } catch {
      setMessageIsError(true);
      setMessage("Something went wrong. Please try again.");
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
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-200">Make room for what matters</p>
            <h2 className="mt-5 max-w-sm font-serif text-4xl font-medium leading-tight tracking-tight lg:text-5xl">Small steps add up to lovely things.</h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/70">Keep your plans in one calm place, and give your day a little more shape.</p>
          </div>
          <p className="relative text-xs text-white/55">A gentle nudge for your everyday.</p>
        </aside>

        <section className="px-6 py-8 sm:px-10 sm:py-12 lg:px-14">
          <div className="mx-auto max-w-md">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-900 sm:hidden dark:text-emerald-300"><span className="text-lg text-amber-700">✳</span> little by little</Link>
            <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-amber-800 sm:mt-0 dark:text-amber-300">Your fresh start</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Create your account</h1>
            <p className="mt-3 text-sm leading-6 text-stone-500 dark:text-stone-400">A few details, then you’re ready to make your first list.</p>

            <form onSubmit={handleSignup} className="mt-8 space-y-5">
              <div>
                <label htmlFor="signup-email" className="mb-2 block text-sm font-medium">Email address</label>
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="min-h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-sm outline-none transition placeholder:text-stone-400 focus:border-amber-600 focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-700 dark:bg-zinc-950"
                  required
                />
              </div>

              <PasswordField id="signup-password" label="Password" placeholder="At least 6 characters" value={password} onChange={setPassword} visible={showPassword} onToggle={() => setShowPassword((shown) => !shown)} autoComplete="new-password" />
              <PasswordField id="signup-confirm-password" label="Confirm password" placeholder="Type your password again" value={confirmPassword} onChange={setConfirmPassword} visible={showConfirmation} onToggle={() => setShowConfirmation((shown) => !shown)} autoComplete="new-password" />

              {message ? <p role={messageIsError ? "alert" : "status"} aria-live="polite" className={`rounded-xl border px-4 py-3 text-sm leading-5 ${messageIsError ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200" : "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"}`}>{message}</p> : null}

              <button type="submit" disabled={loading} className="min-h-12 w-full rounded-xl bg-emerald-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/25 disabled:cursor-wait disabled:opacity-60 motion-reduce:transform-none motion-reduce:transition-none dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300">
                {loading ? "Creating your account…" : "Create account"}
              </button>
            </form>

            <p className="mt-7 border-t border-stone-200 pt-6 text-center text-sm text-stone-600 dark:border-zinc-800 dark:text-stone-400">
              Already have an account? <Link href="/login" className="font-semibold text-emerald-900 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-700 focus-visible:rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/20 dark:text-emerald-300 dark:hover:text-emerald-200">Sign in</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  autoComplete: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          minLength={6}
          className="min-h-12 w-full rounded-xl border border-stone-200 bg-white px-4 pr-20 text-sm outline-none transition placeholder:text-stone-400 focus:border-amber-600 focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-700 dark:bg-zinc-950"
          required
        />
        <button type="button" onClick={onToggle} aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`} className="absolute inset-y-0 right-2 my-1 min-w-14 rounded-lg px-2 text-xs font-semibold text-stone-500 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-stone-400 dark:hover:bg-zinc-800">{visible ? "Hide" : "Show"}</button>
      </div>
    </div>
  );
}
