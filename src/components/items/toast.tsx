export type ToastMessage = { id: number; tone: "success" | "error"; message: string };

export default function Toast({ toast }: { toast: ToastMessage | null }) {
  if (!toast) return <p className="sr-only" role="status" aria-live="polite" />;

  return (
    <div className={`fixed bottom-4 left-1/2 z-50 flex min-h-12 -translate-x-1/2 items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl sm:bottom-6 ${toast.tone === "error" ? "bg-red-700" : "bg-stone-900 dark:bg-stone-100 dark:text-stone-900"}`} role={toast.tone === "error" ? "alert" : "status"} aria-live="polite">
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${toast.tone === "error" ? "bg-red-300" : "bg-emerald-400"}`} />
      {toast.message}
    </div>
  );
}
