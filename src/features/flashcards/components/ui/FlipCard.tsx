"use client";

import { useEffect, useRef } from "react";
import { BookOpen, ChevronRight } from "lucide-react";

interface FlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  isFlipped: boolean;
  onFlip: () => void;
  dragX?: number;
  dragRotate?: number;
  isDragging?: boolean;
  /** Law block items from the module — shown as collapsible Regulation drawer on front side */
  moduleContext?: string[];
}

export function FlipCard({
  front,
  back,
  isFlipped,
  onFlip,
  dragX = 0,
  dragRotate = 0,
  isDragging = false,
  moduleContext = [],
}: FlipCardProps) {
  const hasContext = moduleContext.length > 0;
  const cardRef = useRef<HTMLDivElement>(null);
  const cardTransform = isFlipped
    ? `rotateY(180deg) translateX(${-dragX}px) rotate(${-dragRotate}deg)`
    : `translateX(${dragX}px) rotate(${dragRotate}deg)`;
  const cardTransition = isDragging
    ? "none"
    : "transform 0.48s cubic-bezier(0.22, 1, 0.36, 1)";

  useEffect(() => {
    cardRef.current?.style.setProperty("--card-transform", cardTransform);
    cardRef.current?.style.setProperty("--card-transition", cardTransition);
  }, [cardTransform, cardTransition]);

  return (
    <div className="w-full select-none [perspective:1400px]">
      <div
        ref={cardRef}
        className="relative min-h-[320px] w-full [transform-style:preserve-3d] [transform:var(--card-transform)] [transition:var(--card-transition)] md:min-h-[380px]"
      >
        {/* Front face */}
        <div className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-[var(--ifr-border)] bg-[var(--ifr-surface)] shadow-[var(--ifr-shadow-elevated)] [backface-visibility:hidden]">
          <button
            type="button"
            onClick={!isFlipped ? onFlip : undefined}
            aria-label="Reveal answer"
            className="flex min-h-0 flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ifr-focus-ring)]"
          >
            {front}
          </button>

          {hasContext && (
            <div className="border-t border-[var(--ifr-border)] bg-[var(--ifr-surface-muted)]/60 px-5 py-3">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-[var(--ifr-text-muted)] transition-colors hover:text-[var(--ifr-accent)]">
                  <ChevronRight
                    size={14}
                    aria-hidden="true"
                    className="transition-transform group-open:rotate-90"
                  />
                  <BookOpen size={13} aria-hidden="true" />
                  <span>Regulatory context</span>
                </summary>
                <ul className="mt-2.5 max-h-32 space-y-1.5 overflow-y-auto border-t border-[var(--ifr-border)]/70 pt-2.5">
                  {moduleContext.map((item, i) => (
                    <li
                      key={i}
                      className="text-xs leading-relaxed text-[var(--ifr-text-muted)]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          )}
        </div>

        {/* Back face */}
        <div className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-[var(--ifr-accent)]/40 border-t-4 border-t-[var(--ifr-accent)] bg-[var(--ifr-surface)] shadow-[var(--ifr-shadow-elevated)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          {back}
        </div>
      </div>
    </div>
  );
}
