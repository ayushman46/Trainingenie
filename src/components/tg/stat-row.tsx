import type { ReactNode } from "react";

/**
 * A row of large figures with a hairline between them: the facts under the dark statement band.
 * Each figure is a number the site can count (areas, topics, programmes), never a claim.
 * Three across at every width. `tone="night"` for the dark band.
 */
export function StatRow({ items, tone = "light", className = "" }: { items: { value: ReactNode; label: string; note?: string }[]; tone?: "light" | "night"; className?: string }) {
  const night = tone === "night";
  const rule = night ? "border-night-border" : "border-border";
  return <dl className={`grid grid-cols-3 ${className}`}>
    {items.map((item, index) => <div key={item.label} className={`flex flex-col-reverse items-center justify-end gap-3 px-2 py-6 text-center sm:px-4 sm:py-8 ${rule} ${index > 0 ? "border-l" : ""}`}>
      <dt className={`text-[0.875rem] leading-[1.25] tracking-[-0.015em] sm:text-[1.1875rem] ${night ? "text-night-muted" : "text-copy"}`}>{item.label}{item.note && <span className="mt-1 block type-mono opacity-80">{item.note}</span>}</dt>
      <dd className={`type-figure ${night ? "text-night-foreground" : "text-foreground"}`}>{item.value}</dd>
    </div>)}
  </dl>;
}
