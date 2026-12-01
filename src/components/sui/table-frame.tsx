'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/**
 * The box round a <Table>. Where its columns do not fit (a phone), each row becomes a block of its own: the first cell
 * is the row's title and every other cell sits under it with its column's name beside it, read from the table's head.
 * It goes back to columns as soon as they fit again. With `scroll` the table keeps its columns and scrolls sideways
 * instead: for a table whose point is comparing down a column (sorting, many figures).
 */
export function TableFrame({ scroll, children }: { scroll?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wrap = ref.current;
    const table = wrap?.querySelector('table');
    if (!wrap || !table || typeof ResizeObserver === 'undefined') return;
    // Whenever it scrolls sideways (with `scroll`, or a stacked row still wider than the box), it takes focus so the
    // keys can scroll it too, and says what it is.
    const reach = () => {
        if (wrap.scrollWidth > wrap.clientWidth + 1) {
          wrap.tabIndex = 0;
          wrap.setAttribute('role', 'region');
          if (!wrap.hasAttribute('aria-label')) wrap.setAttribute('aria-label', table.getAttribute('aria-label') || table.querySelector('caption')?.textContent || 'Table');
        } else {
          wrap.removeAttribute('tabindex');
          wrap.removeAttribute('role');
        }
      };
    if (scroll) {
      const sizes = new ResizeObserver(reach);
      sizes.observe(wrap);
      reach();
      return () => sizes.disconnect();
    }
    // The width the columns need, measured while they are columns.
    let needs = 0;
    const label = () => {
      // A heading only for screen readers (ui-sr-only) names no visible line: its cells stand on their own.
      const heads = [...table.querySelectorAll('thead th')].map((th) => {
        const shown = th.cloneNode(true) as HTMLElement;
        shown.querySelectorAll('.ui-sr-only').forEach((el) => el.remove());
        return shown.textContent?.trim() ?? '';
      });
      for (const row of table.querySelectorAll('tbody tr')) {
        [...row.children].forEach((cell, i) => {
          const name = heads[i] ?? '';
          if (name) cell.setAttribute('data-label', name);
          else cell.removeAttribute('data-label');
        });
      }
    };
    const fit = () => {
      const stacked = wrap.hasAttribute('data-stacked');
      if (!stacked) needs = table.scrollWidth;
      const stack = needs > wrap.clientWidth + 1;
      if (stack === stacked) return;
      if (stack) {
        label();
        wrap.setAttribute('data-stacked', '');
      } else {
        wrap.removeAttribute('data-stacked');
        needs = table.scrollWidth;
      }
    };
    const sizes = new ResizeObserver(() => { fit(); reach(); });
    sizes.observe(wrap);
    // Rows added or changed: label them again, and check the columns still fit.
    const changes = new MutationObserver(() => {
      if (wrap.hasAttribute('data-stacked')) {
        label();
        wrap.removeAttribute('data-stacked');
        needs = table.scrollWidth;
        if (needs > wrap.clientWidth + 1) wrap.setAttribute('data-stacked', '');
      } else fit();
    });
    changes.observe(table, { childList: true, subtree: true, characterData: true });
    fit();
    return () => {
      sizes.disconnect();
      changes.disconnect();
    };
  }, [scroll]);
  return (
    <div ref={ref} className="ui-table-wrap">
      {children}
    </div>
  );
}
