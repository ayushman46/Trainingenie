import { DELIVERY_FORMATS } from "@/data/site-copy";

/**
 * The delivery formats as a display triplet (What we do, "Delivery formats"): "Online", "Onsite" and
 * "Hybrid" set large in Geist 500, each with its plain definition. Three ruled paper cells from `md`,
 * each numbered in mono; stacked on phones. No icons. The columns start at `md` rather than `sm`: between 640 and 767px the
 * large words would not fit a third of the width. Phones set the stack a little tighter (32px between
 * formats), and set the words at row size (22px), so they never outrank the 28px chapter heading
 * above them; from `md` they take the display triplet size.
 */
export function DeliveryTriplet({ className = "" }: { className?: string }) {
  return <ul className={`grid border-l border-t border-border md:grid-cols-3 ${className}`}>
    {DELIVERY_FORMATS.map((format, index) => <li key={format.name} className="min-w-0 border-b border-r border-border bg-surface p-5 lg:p-6">
      <p aria-hidden="true" className="type-mono tabular-nums text-muted-foreground">{String(index + 1).padStart(2, "0")}</p>
      <p className="mt-4 type-row text-foreground md:type-triplet">{format.name}</p>
      <p className="mt-3 max-w-[28ch] type-small text-copy md:mt-4">{format.text}</p>
    </li>)}
  </ul>;
}
