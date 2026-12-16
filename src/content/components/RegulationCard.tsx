import { cn } from "@/shared/lib/cn";
import {
  splitCitation,
  splitClauses,
  splitSubject,
} from "./regulationParse";

interface RegulationCardProps {
  items: readonly string[];
}

/**
 * One elevated card per regulation, led by the SUBJECT (what the rule is about),
 * with the citation as a crisp subordinate line and body clauses underneath.
 */
export function RegulationCard({ items }: RegulationCardProps) {
  if (items.length === 0) return null;
  return (
    <section className="mb-5 space-y-3">
      {items.map((item, i) => {
        const { citation, body } = splitCitation(item);
        const { subject, rest } = splitSubject(body);
        const clauses = splitClauses(rest);
        const heading = subject ?? citation;
        const subline = subject ? citation : null;
        return (
          <article
            key={i}
            className={cn(
              "rounded-2xl border border-[var(--ifr-border)] bg-[var(--ifr-surface)] p-5 shadow-[var(--ifr-shadow-card)]",
              "border-l-4 border-l-[var(--ifr-accent)]",
            )}
          >
            {heading && (
              <h3 className="text-[15px] font-semibold leading-snug text-[var(--ifr-text)]">
                {heading}
              </h3>
            )}
            {subline && (
              <p className="eyebrow-accent mt-1 font-mono text-[11px]">{subline}</p>
            )}
            <div className={cn(heading || subline ? "mt-3" : null)}>
              {clauses.length <= 1 ? (
                <p className="text-sm leading-relaxed text-[var(--ifr-text)]/90">
                  {rest}
                </p>
              ) : (
                <>
                  {clauses[0] && (
                    <p className="text-sm leading-relaxed text-[var(--ifr-text)]/90">
                      {clauses[0]}
                    </p>
                  )}
                  <ul className="mt-2.5 space-y-1.5">
                    {clauses.slice(1).map((clause, j) => (
                      <li
                        key={j}
                        className="relative pl-4 text-sm leading-relaxed text-[var(--ifr-text)]/90 before:absolute before:left-0 before:top-2 before:h-1.5 before:w-1.5 before:rounded-full before:bg-[var(--ifr-accent)]/60"
                      >
                        {clause}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
