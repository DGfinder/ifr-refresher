import { Hash } from "lucide-react";

interface NumbersGridProps {
  items: readonly string[];
}

/**
 * Two-column key-numbers readout card. Each item parses as `<value> — <description>`;
 * values render in tabular monospace on a subtle pill surface so limits and minima
 * scan like cockpit instrument readouts.
 */
export function NumbersGrid({ items }: NumbersGridProps) {
  if (items.length === 0) return null;
  return (
    <section className="mb-5 overflow-hidden rounded-2xl border border-[var(--ifr-border)] bg-[var(--ifr-surface)] shadow-[var(--ifr-shadow-card)]">
      <header className="flex items-center gap-1.5 border-b border-[var(--ifr-border)]/70 bg-[var(--ifr-surface-muted)]/60 px-5 py-3">
        <Hash
          size={14}
          aria-hidden="true"
          className="text-[var(--ifr-accent)]"
        />
        <p className="eyebrow-accent">Key Numbers &amp; Limits</p>
      </header>
      <dl className="divide-y divide-[var(--ifr-border)]/60 px-5">
        {items.map((item, i) => {
          const { value, description } = splitNumber(item);
          if (!description) {
            return (
              <div key={i} className="py-3 text-sm leading-relaxed text-[var(--ifr-text)]">
                {item}
              </div>
            );
          }
          return (
            <div
              key={i}
              className="grid grid-cols-1 gap-1.5 py-3 sm:grid-cols-[minmax(0,12rem)_1fr] sm:items-baseline sm:gap-4"
            >
              <dt className="font-mono text-sm font-bold tabular-nums text-[var(--ifr-accent)]">
                {value}
              </dt>
              <dd className="text-sm leading-relaxed text-[var(--ifr-text)]/90">
                {description}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

function splitNumber(item: string): { value: string; description: string | null } {
  const match = item.match(/^([^—–]{1,80})\s+[—–]\s+([\s\S]+)$/);
  if (!match) return { value: item, description: null };
  return { value: match[1]!.trim(), description: match[2]!.trim() };
}
