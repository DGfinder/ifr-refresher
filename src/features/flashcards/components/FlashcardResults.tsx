"use client";

import { Check, Layers, RotateCcw } from "lucide-react";
import type { SessionResults } from "./FlashcardSession";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";

interface FlashcardResultsProps {
  results: SessionResults;
  weakCount: number;
  onStudyWeak: () => void;
  onNewSession: () => void;
  onBackToMenu: () => void;
}

export function FlashcardResults({
  results,
  weakCount,
  onStudyWeak,
  onNewSession,
  onBackToMenu,
}: FlashcardResultsProps) {
  const { total, gotIt, unsure } = results;
  const pct = total > 0 ? Math.round((gotIt / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-lg space-y-5 py-4">
      <Card className="p-6 text-center sm:p-7">
        <p className="eyebrow-accent">Session Complete</p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--ifr-text)]">
          {pct >= 90
            ? "Sharp recall — solid session."
            : pct >= 70
              ? "Good run — keep building consistency."
              : "Session complete — drill your weak spots."}
        </h2>
        <p className="mt-1 text-sm text-[var(--ifr-text-muted)]">
          <span className="font-mono font-semibold text-[var(--ifr-text)]">{gotIt}</span> of{" "}
          <span className="font-mono font-semibold text-[var(--ifr-text)]">{total}</span> card
          {total !== 1 ? "s" : ""} confirmed solid
        </p>

        {total > 0 && (
          <div className="mt-5 text-left">
            <div className="mb-2 flex justify-between text-xs font-semibold">
              <span className="text-[var(--ifr-text-muted)]">Session accuracy</span>
              <span className="font-mono tabular-nums text-[var(--ifr-accent)]">{pct}%</span>
            </div>
            <ProgressBar
              value={pct}
              className="h-2.5"
              indicatorClassName="duration-700"
              aria-label="Flashcard accuracy"
            />
          </div>
        )}
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-surface-muted)] text-[var(--ifr-text-muted)]">
            <Layers size={14} aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ifr-text)]">
            {total}
          </div>
          <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">Reviewed</div>
        </Card>
        <Card className="border-[var(--ifr-success)]/35 bg-[var(--ifr-success-soft)] p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-surface)]/80 text-[var(--ifr-success)]">
            <Check size={14} strokeWidth={2.5} aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ifr-success)]">
            {gotIt}
          </div>
          <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">Got It</div>
        </Card>
        <Card className="border-[var(--ifr-warning)]/35 bg-[var(--ifr-warning-soft)] p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-surface)]/80 text-[var(--ifr-warning)]">
            <RotateCcw size={14} aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ifr-warning)]">
            {unsure}
          </div>
          <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">Unsure</div>
        </Card>
      </div>

      {/* CTAs */}
      <div className="space-y-2.5">
        {weakCount > 0 && (
          <Button
            onClick={onStudyWeak}
            size="lg"
            className="w-full rounded-xl border-2 border-[var(--ifr-warning)]/45 bg-[var(--ifr-warning-soft)] py-6 text-sm font-semibold text-[var(--ifr-warning)] hover:border-[var(--ifr-warning)]/80 hover:bg-[var(--ifr-warning-soft)] active:scale-[0.985]"
          >
            Study Weak Cards — {weakCount} remaining
          </Button>
        )}
        <Button
          onClick={onNewSession}
          size="lg"
          className="w-full rounded-xl py-6 text-sm font-semibold active:scale-[0.985]"
        >
          Start Another Session
        </Button>
        <Button
          onClick={onBackToMenu}
          variant="ghost"
          size="lg"
          className="w-full text-sm font-medium text-[var(--ifr-text-muted)] hover:text-[var(--ifr-text)]"
        >
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
}
