'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Things that wrap onto rows share the rows evenly: eleven scores on a phone are 6 and 5, never 5, 5 and a lone 10;
 * three cells are two and one that takes the whole row. It sets `--cols` on its one child from the child's width:
 * as many columns as fit at `least` rem each (or the height of the first item, if more), spread over as few rows as
 * that takes. Without scripts the CSS fills each row as it can.
 */
export function EvenRows({ least = 2.5, children }: { least?: number; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current?.firstElementChild as HTMLElement | null;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const even = () => {
      const items = el.children.length;
      if (!items) return;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const first = el.firstElementChild as HTMLElement;
      const size = Math.max(least * rem, least <= 3 ? first.offsetHeight : 0);
      const fit = Math.max(1, Math.floor((el.clientWidth + gap) / (size + gap)));
      const rows = Math.ceil(items / fit);
      el.style.setProperty('--cols', String(Math.ceil(items / rows)));
    };
    const watch = new ResizeObserver(even);
    watch.observe(el);
    const changes = new MutationObserver(even);
    changes.observe(el, { childList: true });
    even();
    return () => {
      watch.disconnect();
      changes.disconnect();
    };
  }, [least]);
  return <span ref={ref} className="ui-contents">{children}</span>;
}
