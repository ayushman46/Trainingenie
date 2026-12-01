import { PHASES } from "@/components/site/areas";
import { UI_LABELS } from "@/data/site-copy";

/**
 * The three phases (Understand, Shape, Deliver) as one ruled row of cells that share their hairlines:
 * a red square and "Phase n" in mono capitals, the phase name and its line. Three across from `md`,
 * stacked on phones. The cells are transparent, so the row sits on any band. `size="compact"` sets
 * each phase as a list item (17px medium name, 15px line, tighter cells) under a section head that
 * already outranks it (the HowItWorks strip); the default (the landing, the methodology) keeps the
 * h3 size.
 */
export function PhaseLine({ headingLevel = 3, size = "default", className = "" }: { headingLevel?: 3 | 4; size?: "default" | "compact"; className?: string }) {
  const compact = size === "compact";
  const Heading = headingLevel === 4 ? "h4" : "h3";
  return <div className={className}>
    <ol className="grid border-l border-t border-border md:grid-cols-3">
      {PHASES.map((phase, index) => <li key={phase.name} className={`border-b border-r border-border ${compact ? "p-4 md:p-5" : "p-5 md:p-6"}`}>
        <p className="flex items-center gap-2 type-mono tabular-nums text-muted-foreground"><span aria-hidden="true" className="size-1.5 shrink-0 bg-accent" />{UI_LABELS.phase} {index + 1}</p>
        <Heading className={`text-foreground ${compact ? "mt-3 type-item" : "mt-4 type-h3 md:mt-8"}`}>{phase.name}</Heading>
        <p className={`text-copy ${compact ? "mt-1.5 max-w-measure type-ui" : "mt-2.5 max-w-[32ch] type-small"}`}>{phase.line}</p>
      </li>)}
    </ol>
  </div>;
}
