/**
 * A programme's key concepts as a ruled grid of paper cells: a mono numeral, the concept's name and
 * what it covers. The cells share their hairlines (the list draws the top and left rules, each cell
 * its right and bottom), so a last row with fewer cells leaves the band showing rather than an empty
 * box. Three across from `lg`, two from `sm`, one on phones. The <ol> keeps the order for assistive
 * technology; the numerals are decorative.
 */
export function ConceptList({ items, className = "" }: { items: { name: string; detail: string }[]; className?: string }) {
  return <ol className={`grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
    {items.map((concept, index) => <li key={concept.name} className="border-b border-r border-border bg-surface p-5 sm:p-6 lg:p-7">
      <p aria-hidden="true" className="flex items-center gap-2 type-mono tabular-nums text-muted-foreground"><span className="size-1.5 shrink-0 bg-accent" />{String(index + 1).padStart(2, "0")}</p>
      <h3 className="mt-4 max-w-[28ch] type-h4 text-foreground">{concept.name}</h3>
      <p className="mt-2.5 type-small text-copy">{concept.detail}</p>
    </li>)}
  </ol>;
}
