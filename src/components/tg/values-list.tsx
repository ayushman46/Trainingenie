import { PRIDE_VALUES } from "@/data";

/**
 * The five PRIDE values as a ruled grid of paper cells that share their hairlines: the display letter
 * in bulb red, the value's name and its text. Five across from `xl`, so the acronym reads along the
 * top edge; from `sm` two across, the last value spanning the row; one column on phones, where the
 * letter hangs beside the name. Each cell is a dt / dd pair in one description list.
 */
export function ValuesList({ className = "" }: { className?: string }) {
  return <dl className={`grid border-l border-t border-border sm:grid-cols-2 xl:grid-cols-5 ${className}`}>
    {PRIDE_VALUES.map((value) => <div key={value.letter} className="border-b border-r border-border bg-surface p-5 sm:p-6 sm:last:col-span-2 xl:last:col-span-1">
      <dt className="flex items-baseline gap-4 sm:block">
        <span aria-hidden="true" className="block type-figure text-accent">{value.letter}</span>
        <span className="block type-h3 text-foreground sm:mt-8">{value.title}</span>
      </dt>
      <dd className="mt-3 max-w-measure type-ui text-copy">{value.text}</dd>
    </div>)}
  </dl>;
}
