import type { ReactNode } from "react";

/**
 * The small label above a heading: mono capitals behind a bulb-red square, the site's one recurring
 * mark. `n` is accepted for compatibility with the numbered v5 labels but is not shown.
 * `as="h2"` makes the label itself the section heading. `tone="night"` for the dark band.
 * `boxed` sets it as a small paper chip (the opening of the dark statement band).
 */
export function Label({ tone = "light", as: Tag = "p", id, boxed = false, className = "", children }: { n?: string; tone?: "light" | "night"; as?: "p" | "h2" | "span"; id?: string; boxed?: boolean; className?: string; children: ReactNode }) {
  const colour = boxed ? "bg-surface px-2.5 py-1.5 text-foreground" : tone === "night" ? "text-night-muted" : "text-copy";
  return <Tag id={id} className={`flex w-fit items-center gap-2 type-mono ${colour} ${className}`}><span aria-hidden="true" className="size-1.5 shrink-0 bg-accent" />{children}</Tag>;
}
