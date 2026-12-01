'use client';
import { useEffect, useId, type ComponentProps, type ReactNode } from 'react';
import {
  visibleWaterfallRows,
  Waterfall as Root,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
  type WaterfallData,
} from '@ui-sdk/react/waterfall';
import { cn } from './cn';
import { useMessages, useUILocale } from './messages';

export type WaterfallSpan = WaterfallData[number];
export { visibleWaterfallRows };

export type WaterfallProps = Omit<ComponentProps<typeof Root>, 'className' | 'children'> & {
  /** The heading over the names. */
  nameHeader?: ReactNode;
  /** More columns between the name and the bars: a size, a status. */
  columns?: Array<{ header: ReactNode; cell: (span: WaterfallSpan) => ReactNode }>;
  /** Moments marked on the time axis, in milliseconds: "First paint". */
  marks?: Array<{ time: number; label: ReactNode }>;
  /** The most ticks on the axis. */
  maxTicks?: number;
  className?: string;
  /** What it shows: "Network requests". */
  'aria-label': string;
};

/**
 * Things that start and last, as bars on one time axis: a page's requests, the steps of a job, a trace. Each span has
 * a `value`, a `label`, a `start` and a `duration` in milliseconds, and may hold the spans it started as `children`:
 * those open and close with the arrow keys or a press on the arrow. `value` and `onValueChange` hold the chosen span.
 */
export function Waterfall({ items, nameHeader: nameHead, columns = [], marks = [], maxTicks = 5, className, ...props }: WaterfallProps) {
  const m = useMessages();
  const nameHeader = nameHead ?? m.name;
  // Every row is rendered; the component hides the ones inside a closed span.
  const rows = visibleWaterfallRows(items, everyBranch(items));
  // The head's labels never collide: measured after layout and whenever the head changes size.
  const id = useId();
  useEffect(() => {
    const track = document.querySelector<HTMLElement>(`[data-waterfall="${CSS.escape(id)}"] .ui-waterfall-head > .ui-waterfall-track`);
    if (!track || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(() => spaceLabels(track));
    watch.observe(track);
    spaceLabels(track);
    return () => watch.disconnect();
  }, [id, marks.length, maxTicks]);
  return (
    <Root items={items} data-waterfall={id} className={cn('ui-waterfall', className)} style={{ ['--columns' as string]: columns.length }} {...props}>
      <WaterfallHeaderRow className="ui-waterfall-row ui-waterfall-head">
        <WaterfallColumnHeader className="ui-waterfall-name">{nameHeader}</WaterfallColumnHeader>
        {columns.map((column, i) => (
          <WaterfallColumnHeader key={i} className="ui-waterfall-cell">
            {column.header}
          </WaterfallColumnHeader>
        ))}
        <WaterfallColumnHeader aria-label={m.timeline} className="ui-waterfall-track">
          <WaterfallAxis maxTicks={maxTicks} className="ui-waterfall-axis" />
          {marks.map((mark) => (
            <WaterfallMark key={mark.time} time={mark.time} className="ui-waterfall-mark">
              {mark.label}
            </WaterfallMark>
          ))}
        </WaterfallColumnHeader>
      </WaterfallHeaderRow>
      {rows.map(({ item }) => (
        <WaterfallRow key={item.value} value={item.value} className="ui-waterfall-row">
          <WaterfallRowHeader className="ui-waterfall-name">
            {item.children?.length ? (
              <WaterfallIndicator className="ui-waterfall-indicator">
                <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </WaterfallIndicator>
            ) : null}
            <span className="ui-waterfall-label">{item.label}</span>
          </WaterfallRowHeader>
          {columns.map((column, i) => (
            <WaterfallCell key={i} className="ui-waterfall-cell">
              {column.cell(item)}
            </WaterfallCell>
          ))}
          <WaterfallBar className="ui-waterfall-track" />
        </WaterfallRow>
      ))}
    </Root>
  );
}

/**
 * A mark's label sits after its line, or before it where it would run past the edge (`data-end`). A tick's label that
 * would touch a mark's label or the tick before it hides (`data-crowded`); its line stays. So does a mark's label
 * that fits on neither side of its line, on a narrow screen.
 */
function spaceLabels(track: HTMLElement) {
  const box = track.getBoundingClientRect();
  const marks = [...track.querySelectorAll<HTMLElement>('.ui-waterfall-mark')];
  for (const mark of marks) {
    mark.removeAttribute('data-end');
    mark.removeAttribute('data-crowded');
    if (mark.getBoundingClientRect().right > box.right) mark.setAttribute('data-end', '');
    // Too narrow for the label on either side of its line: the line stays, the label goes into its name.
    if (mark.getBoundingClientRect().left < box.left) {
      mark.removeAttribute('data-end');
      mark.setAttribute('data-crowded', '');
      mark.title = mark.textContent ?? '';
    }
  }
  const taken = marks.filter((mark) => !mark.hasAttribute('data-crowded')).map((mark) => mark.getBoundingClientRect());
  let last = -Infinity;
  for (const tick of track.querySelectorAll<HTMLElement>('[data-slot="waterfall-tick"]')) {
    tick.removeAttribute('data-crowded');
    const r = tick.getBoundingClientRect();
    const clash = r.left < last + 6 || r.right > box.right || taken.some((m) => r.right > m.left - 4 && r.left < m.right + 4);
    if (clash) tick.setAttribute('data-crowded', '');
    else last = r.right;
  }
}

function everyBranch(items: WaterfallData): string[] {
  return items.flatMap((item) => (item.children?.length ? [item.value, ...everyBranch(item.children)] : []));
}
