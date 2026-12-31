import { Sparkles } from 'lucide-react';

export function Logo({ dark = false, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6246EA] via-[#00B8D9] to-[#20C997] shadow-md shadow-[#6246EA]/25">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <path d="M16 2v4M8 2v4M3 10h18" />
          <path d="M9 15l2 2 4-4" />
        </svg>
        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FF6B35] text-white shadow-sm">
          <Sparkles className="h-2 w-2" />
        </span>
      </div>
      {!compact && (
        <div className="leading-tight">
          <span
            className={`font-display text-lg font-extrabold tracking-tight ${
              dark ? 'text-white' : 'text-[#111827]'
            }`}
          >
            Class<span className="text-[#6246EA]">Rescue</span>
          </span>
          <span
            className={`block text-[10px] font-semibold uppercase tracking-wider ${
              dark ? 'text-[#00B8D9]' : 'text-[#00B8D9]'
            }`}
          >
            AI Timetable Engine
          </span>
        </div>
      )}
    </div>
  );
}
