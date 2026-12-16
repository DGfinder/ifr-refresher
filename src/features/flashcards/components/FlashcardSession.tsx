"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { Check, ExternalLink, Flame, RotateCcw, RotateCw, X } from "lucide-react";
import type { DrillQuestion, DrillRating, QuestionSourceKind } from "@/features/drill";
import type { ProgramId } from "@/features/programs";
import { FlipCard } from "./ui/FlipCard";
import { RatingButtons } from "./ui/RatingButtons";
import { CardProgress } from "./ui/CardProgress";
import { useDrill, getModuleContext } from "@/features/drill";
import { allPracticeSections as sections } from "@/content/practice";
import { airlineStudySections } from "@/content/registry/sections";
import { cn } from "@/shared/lib/cn";

export interface SessionResults {
  total: number;
  gotIt: number;
  unsure: number;
}

interface FlashcardSessionProps {
  queue: DrillQuestion[];
  programId: ProgramId;
  onEnd: (results: SessionResults) => void;
}

const SWIPE_THRESHOLD = 50;
const TILT_MAX = 10; // degrees

const AIRLINE_SECTION_IDS = new Set(airlineStudySections.map((s) => s.sectionId));

const KIND_LABELS: Record<QuestionSourceKind, string> = {
  legacy_qa: "Recall",
  ipc: "IPC Oral",
  airline: "Airline Panel",
  trap: "Examiner Trap",
  numeric: "Key Number",
  scenario: "Scenario",
};

function getLessonHref(sectionId: string, moduleId: string): string {
  if (AIRLINE_SECTION_IDS.has(sectionId)) {
    return `/airline?section=${encodeURIComponent(sectionId)}&module=${encodeURIComponent(moduleId)}`;
  }
  return `/study/${encodeURIComponent(moduleId)}`;
}

export function FlashcardSession({ queue, programId, onEnd }: FlashcardSessionProps) {
  const { updateRating } = useDrill(sections, { programId, mode: "adaptive" });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [hasFlippedOnce, setHasFlippedOnce] = useState(false);
  const [gotItCount, setGotItCount] = useState(0);
  const [unsureCount, setUnsureCount] = useState(0);
  const [streak, setStreak] = useState(0);

  // Swipe/drag state
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef<number | null>(null);

  const currentCard = queue[currentIndex] ?? null;
  const total = queue.length;

  const advance = useCallback(
    (rating: DrillRating) => {
      if (!currentCard) return;
      updateRating(currentCard.id, rating);

      const newGotIt = gotItCount + (rating === "got-it" ? 1 : 0);
      const newUnsure = unsureCount + (rating === "unsure" ? 1 : 0);

      if (rating === "got-it") {
        setGotItCount(newGotIt);
        setStreak((s) => s + 1);
      } else {
        setUnsureCount(newUnsure);
        setStreak(0);
      }

      const nextIndex = currentIndex + 1;
      if (nextIndex >= total) {
        onEnd({ total, gotIt: newGotIt, unsure: newUnsure });
      } else {
        setCurrentIndex(nextIndex);
        setIsFlipped(false);
        setDragX(0);
      }
    },
    [currentCard, currentIndex, total, gotItCount, unsureCount, updateRating, onEnd]
  );

  const handleFlip = useCallback(() => {
    setIsFlipped(true);
    setHasFlippedOnce(true);
  }, []);

  const handleEnd = useCallback(() => {
    onEnd({ total: currentIndex, gotIt: gotItCount, unsure: unsureCount });
  }, [onEnd, currentIndex, gotItCount, unsureCount]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "Escape") {
        handleEnd();
        return;
      }
      if (!isFlipped) {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          handleFlip();
        }
      } else {
        if (e.key === "ArrowRight") advance("got-it");
        if (e.key === "ArrowLeft") advance("unsure");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isFlipped, handleFlip, advance, handleEnd]);

  // Pointer/swipe handlers (only active after flip)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isFlipped) return;
    if ((e.target as HTMLElement).closest("a, button")) return;
    dragStartX.current = e.clientX;
    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || dragStartX.current === null) return;
    setDragX(e.clientX - dragStartX.current);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const dx = dragX;
    setDragX(0);
    dragStartX.current = null;
    if (dx > SWIPE_THRESHOLD) advance("got-it");
    else if (dx < -SWIPE_THRESHOLD) advance("unsure");
  };

  const dragRotate = isDragging ? (dragX / 300) * TILT_MAX : 0;

  if (!currentCard) return null;

  const isNumericAnswer = currentCard.kind === "numeric";
  const isTrapCard = currentCard.kind === "trap";
  const lessonHref = getLessonHref(currentCard.sectionId, currentCard.moduleId);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      {/* Top bar */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleEnd}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--ifr-border)] bg-[var(--ifr-surface)] text-[var(--ifr-text-muted)] shadow-[var(--ifr-shadow-card)] transition-colors hover:border-[var(--ifr-accent)]/50 hover:text-[var(--ifr-text)]"
          aria-label="End session"
        >
          <X size={17} />
        </button>
        <div className="flex-1">
          <CardProgress current={currentIndex + 1} total={total} />
        </div>
        {streak >= 3 && (
          <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--ifr-warning)]/35 bg-[var(--ifr-warning-soft)] px-3 py-1 text-xs font-semibold text-[var(--ifr-warning)]">
            <Flame size={13} aria-hidden="true" />
            <span className="font-mono tabular-nums">{streak}</span>
          </div>
        )}
      </div>

      {/* Card stack */}
      <div
        className="relative pb-2"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Subtle depth stack layers */}
        {currentIndex + 2 < total && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-5 bottom-0 top-3 rounded-2xl border border-[var(--ifr-border)] bg-[var(--ifr-surface)] opacity-45"
          />
        )}
        {currentIndex + 1 < total && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2.5 bottom-1 top-1.5 rounded-2xl border border-[var(--ifr-border)] bg-[var(--ifr-surface)] opacity-75"
          />
        )}

        {/* Swipe direction hints */}
        {isDragging && dragX > 20 && (
          <div className="pointer-events-none absolute left-4 top-1/2 z-20 flex -translate-y-1/2 items-center gap-1.5 rounded-xl border-2 border-[var(--ifr-success)] bg-[var(--ifr-success-soft)] px-3.5 py-2 text-sm font-bold text-[var(--ifr-success)] shadow-[var(--ifr-shadow-elevated)]">
            <Check size={16} aria-hidden="true" />
            <span>Got it</span>
          </div>
        )}
        {isDragging && dragX < -20 && (
          <div className="pointer-events-none absolute right-4 top-1/2 z-20 flex -translate-y-1/2 items-center gap-1.5 rounded-xl border-2 border-[var(--ifr-warning)] bg-[var(--ifr-warning-soft)] px-3.5 py-2 text-sm font-bold text-[var(--ifr-warning)] shadow-[var(--ifr-shadow-elevated)]">
            <RotateCcw size={15} aria-hidden="true" />
            <span>Unsure</span>
          </div>
        )}

        <div className="relative z-10">
          <FlipCard
            isFlipped={isFlipped}
            onFlip={handleFlip}
            dragX={dragX}
            dragRotate={dragRotate}
            isDragging={isDragging}
            moduleContext={getModuleContext(sections, currentCard.sectionId, currentCard.moduleId)}
            front={
              <div className="flex h-full min-h-0 flex-1 flex-col">
                {/* Front header */}
                <div className="flex items-center justify-between gap-2 border-b border-[var(--ifr-border)]/70 px-6 py-3.5">
                  <span className="eyebrow">Question</span>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      isTrapCard
                        ? "border-[var(--ifr-warning)]/35 bg-[var(--ifr-warning-soft)] text-[var(--ifr-warning)]"
                        : "border-[var(--ifr-accent)]/30 bg-[var(--ifr-accent-soft)] text-[var(--ifr-accent)]",
                    )}
                  >
                    {KIND_LABELS[currentCard.kind]}
                  </span>
                </div>

                {/* Front prompt */}
                <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-6 py-6 md:px-8">
                  <p className="text-center text-lg font-semibold leading-relaxed text-[var(--ifr-text)] md:text-xl">
                    {currentCard.prompt}
                  </p>
                </div>

                {/* Front footer */}
                <div className="flex items-center justify-between gap-3 border-t border-[var(--ifr-border)]/70 px-6 py-3 text-xs text-[var(--ifr-text-muted)]">
                  <span className="truncate">
                    {currentCard.sectionTitle} › {currentCard.moduleTitle}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--ifr-accent)]">
                    <RotateCw size={12} aria-hidden="true" />
                    <span>Flip</span>
                  </span>
                </div>
              </div>
            }
            back={
              <div className="flex h-full min-h-0 flex-1 flex-col">
                {/* Back header */}
                <div className="flex items-center justify-between gap-2 border-b border-[var(--ifr-border)]/70 bg-[var(--ifr-accent-soft)]/50 px-6 py-3">
                  <span className="eyebrow-accent">Answer</span>
                  <span className="truncate text-xs font-medium text-[var(--ifr-text-muted)]">
                    {currentCard.moduleTitle}
                  </span>
                </div>

                {/* Back answer */}
                <div className="flex min-h-0 flex-1 items-center overflow-y-auto px-6 py-5 md:px-8">
                  <p
                    className={cn(
                      "w-full whitespace-pre-line leading-relaxed text-[var(--ifr-text)]",
                      isNumericAnswer
                        ? "text-center font-mono text-2xl font-bold tracking-tight text-[var(--ifr-accent)] md:text-3xl"
                        : "text-base md:text-[17px]",
                    )}
                  >
                    {currentCard.answer}
                  </p>
                </div>

                {/* Back footer */}
                <div className="flex items-center justify-between gap-3 border-t border-[var(--ifr-border)]/70 px-6 py-3">
                  <span className="truncate rounded-full border border-[var(--ifr-accent)]/25 bg-[var(--ifr-accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--ifr-accent)]">
                    {currentCard.sectionTitle}
                  </span>
                  <Link
                    href={lessonHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--ifr-accent)] underline-offset-4 hover:underline"
                  >
                    <span>Open lesson</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            }
          />
        </div>
      </div>

      {/* Flip hint / Rating buttons */}
      {!isFlipped ? (
        <div className="flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={handleFlip}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--ifr-cta-bg)] py-4 text-sm font-semibold text-[var(--ifr-cta-fg)] shadow-[var(--ifr-shadow-card)] transition-all hover:bg-[var(--ifr-cta-bg-hover)] active:scale-[0.985]"
          >
            <RotateCw size={16} aria-hidden="true" />
            <span>Reveal Answer</span>
          </button>
          {!hasFlippedOnce && (
            <p className="text-xs text-[var(--ifr-text-muted)]">
              Tap card or press{" "}
              <kbd className="rounded border border-[var(--ifr-border)] bg-[var(--ifr-surface)] px-1.5 py-0.5 font-mono text-[11px]">
                Space
              </kbd>{" "}
              to flip
            </p>
          )}
        </div>
      ) : (
        <RatingButtons onRate={advance} />
      )}
    </div>
  );
}
