import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers, Plane } from "lucide-react";
import { StudyScreen } from "@/features/study";
import { airlineStudySections } from "@/content/registry/sections";

export const metadata = {
  title: "Airline Transition · IFR Quick Study",
  description:
    "Build upward from the IFR Cheat Sheet baseline into Performance Class A, Part 121/135 fuel/EDTO/MEL, swept-wing jet high-altitude ops, and multi-crew CRM/TEM.",
};

export default function AirlineTransitionPage() {
  return (
    <div>
      <div className="mx-auto max-w-[1100px] px-6 pt-6">
        <section className="rounded-2xl border border-[var(--ifr-accent)]/30 bg-[var(--ifr-surface)] p-5 shadow-[var(--ifr-shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--ifr-accent-soft)] text-[var(--ifr-accent)]">
                <Plane size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="eyebrow-accent">Beyond the IFR Baseline</p>
                <h1 className="mt-0.5 text-xl font-bold tracking-tight text-[var(--ifr-text)]">
                  Airline Transition Track
                </h1>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--ifr-text-muted)]">
                  Performance Class A, Part 121/135 fuel/EDTO/MEL, swept-wing jet high-altitude
                  ops, RVSM/LVO, and multi-crew CRM/TEM — built directly above the IFR cheat sheet.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <Link
                href="/flashcard?program=airline"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--ifr-cta-bg)] px-4 py-2.5 text-[var(--ifr-cta-fg)] shadow-[var(--ifr-shadow-card)] transition-colors hover:bg-[var(--ifr-cta-bg-hover)]"
              >
                <Layers size={14} aria-hidden="true" />
                <span>Practice Airline Cards</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link
                href="/quiz?program=airline"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--ifr-border)] bg-[var(--ifr-surface-muted)] px-4 py-2.5 text-[var(--ifr-text)] transition-colors hover:border-[var(--ifr-accent)]/60 hover:text-[var(--ifr-accent)]"
              >
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>Airline Quiz</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
      <StudyScreen sectionsOverride={airlineStudySections} basePath="/airline" />
    </div>
  );
}
