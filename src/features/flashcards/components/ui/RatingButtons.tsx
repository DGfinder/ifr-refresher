"use client";

import { Check, RotateCcw } from "lucide-react";
import type { DrillRating } from "@/features/drill";

interface RatingButtonsProps {
  onRate: (rating: DrillRating) => void;
  disabled?: boolean;
}

export function RatingButtons({ onRate, disabled }: RatingButtonsProps) {
  return (
    <div className="flex w-full gap-3 animate-in slide-in-from-bottom-3 duration-200">
      <button
        type="button"
        onClick={() => onRate("unsure")}
        disabled={disabled}
        className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[var(--ifr-warning)]/45 bg-[var(--ifr-warning-soft)] px-4 py-4 text-sm font-semibold text-[var(--ifr-warning)] shadow-[var(--ifr-shadow-card)] transition-all hover:-translate-y-0.5 hover:border-[var(--ifr-warning)]/80 active:translate-y-0 active:scale-[0.98] disabled:opacity-50"
      >
        <RotateCcw size={17} aria-hidden="true" />
        <span>Unsure</span>
        <kbd className="hidden rounded border border-[var(--ifr-warning)]/30 bg-[var(--ifr-surface)]/80 px-1.5 py-0.5 font-mono text-[11px] sm:inline-block">
          ←
        </kbd>
      </button>

      <button
        type="button"
        onClick={() => onRate("got-it")}
        disabled={disabled}
        className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[var(--ifr-success)]/45 bg-[var(--ifr-success-soft)] px-4 py-4 text-sm font-semibold text-[var(--ifr-success)] shadow-[var(--ifr-shadow-card)] transition-all hover:-translate-y-0.5 hover:border-[var(--ifr-success)]/80 active:translate-y-0 active:scale-[0.98] disabled:opacity-50"
      >
        <Check size={17} strokeWidth={2.5} aria-hidden="true" />
        <span>Got it</span>
        <kbd className="hidden rounded border border-[var(--ifr-success)]/30 bg-[var(--ifr-surface)]/80 px-1.5 py-0.5 font-mono text-[11px] sm:inline-block">
          →
        </kbd>
      </button>
    </div>
  );
}
