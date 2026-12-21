export default function ProgressRing({ done, total }: { done: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const radius = 25;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative grid h-[68px] w-[68px] shrink-0 place-items-center" role="img" aria-label={`${percent}% complete`}>
      <svg aria-hidden="true" viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
        <circle cx="32" cy="32" r={radius} fill="none" stroke="currentColor" strokeWidth="5" className="text-stone-200 dark:text-zinc-700" />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
          className="text-amber-600 transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none dark:text-amber-400"
        />
      </svg>
      <span className="text-sm font-bold tabular-nums text-stone-800 dark:text-stone-100">{percent}%</span>
    </div>
  );
}
