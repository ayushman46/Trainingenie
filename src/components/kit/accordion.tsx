"use client";

import { useState, type ReactNode } from "react";
import { Accordion as SupplyAccordion, AccordionItem } from "@/components/sui/tabs";

export type AccordionEntry = { question: string; answer: ReactNode };

/**
 * Questions that expand independently, drawn with Supply UI's accordion: a paper box of ruled rows,
 * each question a real heading (h3) holding a button (aria-expanded / aria-controls). Opening one
 * leaves the others as they are, so the question just clicked never moves under the pointer. Closed
 * answers stay in the HTML for search engines (the kit keeps its panels mounted), hidden until found
 * where the browser supports it, so find-in-page opens them.
 * `forceOpen` opens matching items (used by the FAQ search) without changing the user's choice.
 * `headingLevel` is kept for existing callers; the kit's header is an h3.
 */
export function Accordion({ items, defaultOpen = -1, forceOpen, className = "" }: { items: AccordionEntry[]; defaultOpen?: number; headingLevel?: 3; forceOpen?: (index: number) => boolean; className?: string }) {
  const [open, setOpen] = useState<string[]>(() => (defaultOpen >= 0 ? [String(defaultOpen)] : []));
  const forced = forceOpen ? items.flatMap((_, index) => (forceOpen(index) ? [String(index)] : [])) : [];
  const value = [...new Set([...open, ...forced])];

  return <SupplyAccordion multiple hiddenUntilFound value={value} onValueChange={(next) => setOpen(next as string[])} className={className}>
    {items.map(({ question, answer }, index) => <AccordionItem key={question} value={String(index)} title={<span className="text-[1rem] leading-[1.4] text-balance">{question}</span>}>
      <div className="max-w-measure type-body text-pretty text-copy">{answer}</div>
    </AccordionItem>)}
  </SupplyAccordion>;
}
