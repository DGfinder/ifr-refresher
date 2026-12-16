import Link from "next/link";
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
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--ifr-border)] bg-[var(--ifr-surface)] px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ifr-accent)]">
              Beyond the IFR Baseline
            </p>
            <p className="text-sm text-[var(--ifr-text-muted)]">
              Part 121/135, Performance Class A, swept-wing jet operations, and multi-crew CRM/TEM.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium">
            <Link
              href="/flashcard?program=airline"
              className="rounded-lg border border-[var(--ifr-accent)]/40 bg-[var(--ifr-accent)]/10 px-3 py-1.5 text-[var(--ifr-accent)] transition-colors hover:bg-[var(--ifr-accent)]/20"
            >
              Practice Airline Cards
            </Link>
            <Link
              href="/quiz?program=airline"
              className="rounded-lg border border-[var(--ifr-border)] bg-[var(--ifr-surface-muted)] px-3 py-1.5 text-[var(--ifr-text)] transition-colors hover:border-[var(--ifr-accent)]/50"
            >
              Airline Quiz
            </Link>
          </div>
        </div>
      </div>
      <StudyScreen sectionsOverride={airlineStudySections} basePath="/airline" />
    </div>
  );
}
