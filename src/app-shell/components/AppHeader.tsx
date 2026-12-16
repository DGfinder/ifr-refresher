"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sun, Moon, Navigation2 } from "lucide-react";

export function AppHeader() {
  const [isDark, setIsDark] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Initialize theme from localStorage on mount
  useEffect(() => {
    queueMicrotask(() => {
      let savedTheme: string | null = null;
      try { savedTheme = window.localStorage.getItem("ifrTheme"); } catch { /* Theme still works without storage. */ }
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const shouldBeDark = savedTheme === "dark" || (!savedTheme && prefersDark);
      setIsDark(shouldBeDark);
      setIsHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark, isHydrated]);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    if (newIsDark) {
      document.documentElement.classList.add("dark");
      try { localStorage.setItem("ifrTheme", "dark"); } catch { /* Keep theme for this visit. */ }
    } else {
      document.documentElement.classList.remove("dark");
      try { localStorage.setItem("ifrTheme", "light"); } catch { /* Keep theme for this visit. */ }
    }
    setIsDark(newIsDark);
  };

  return (
    <header className="border-b border-[var(--ifr-border)]/80 bg-[var(--ifr-surface)]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:block focus:p-3">Skip to content</a>
      <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 px-5 py-3 md:px-6">
        <Link href="/" className="group flex items-center gap-3 rounded-xl" aria-label="IFR Quick Study home">
          <span className="flex size-9 items-center justify-center rounded-xl bg-[var(--ifr-navy)] text-[var(--ifr-on-navy)] shadow-[var(--ifr-shadow-card)] transition-transform duration-150 group-hover:scale-[1.03]">
            <Navigation2 size={19} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-base font-bold leading-tight tracking-tight text-[var(--ifr-text)] sm:text-lg">
              IFR Quick Study
            </span>
            <span className="block text-xs text-[var(--ifr-text-muted)]">
              Australian IFR &amp; Airline Transition
            </span>
          </span>
        </Link>
        <button
          onClick={toggleTheme}
          type="button"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[var(--ifr-border)] bg-[var(--ifr-surface)] transition-colors hover:border-[var(--ifr-accent)]/50 hover:bg-[var(--ifr-surface-muted)]"
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isHydrated ? (
            isDark ? (
              <Sun className="h-4 w-4 text-[var(--ifr-text-muted)]" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--ifr-text-muted)]" />
            )
          ) : (
            <div className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  );
}
