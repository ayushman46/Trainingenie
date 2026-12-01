'use client';
import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import {
  Calendar as BaseCalendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
} from '@ui-sdk/react/calendar';
import { cn } from './cn';
import { useMessages, useUILocale } from './messages';

const stepButton = 'ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm';
const arrow = (d: string) => (
  <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

export type CalendarLook = {
  /** Days with something on them: they get a dot. "YYYY-MM-DD". */
  marked?: string[];
  /** Dropdowns for the month and the year instead of the title: for a birthday, or any date far from today. */
  selects?: boolean;
  /** How many months show side by side. */
  months?: number;
};

/** The inside of a calendar: title, arrows and the month grids. <Calendar> and <DatePicker> both draw it. */
export function CalendarMonths({ marked, selects, months = 1 }: CalendarLook) {
  const m = useMessages();
  const grids = useRef<HTMLDivElement>(null);
  const shown = useRef('');
  // A new month fades and slides in from the side it came from, with its title; nothing just changes. The grid is
  // redrawn by UI SDK without this component drawing again, so the month is watched in the grid itself.
  useLayoutEffect(() => {
    const box = grids.current;
    const root = box?.parentElement;
    if (!box || !root || typeof MutationObserver === 'undefined') return;
    // A day from the middle of the grid is always in the month shown (the first row can hold the month before).
    const monthNow = () => box.querySelectorAll<HTMLElement>('[data-slot="calendar-day"]')[15]?.dataset.value?.slice(0, 7) ?? '';
    shown.current = monthNow();
    const watch = new MutationObserver(() => {
      const month = monthNow();
      if (!month || month === shown.current) return;
      root.removeAttribute('data-ui-turn');
      void root.offsetWidth;
      root.setAttribute('data-ui-turn', month > shown.current ? 'next' : 'prev');
      shown.current = month;
    });
    watch.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-value', 'aria-label'] });
    return () => watch.disconnect();
  }, []);
  return (
    <>
      <div className="ui-calendar-head">
        {selects ? (
          <span className="ui-row ui-gap-1 ui-row--nowrap">
            <CalendarHeading className="ui-sr-only" />
            <CalendarMonthSelect aria-label={m.month} className="ui-input ui-input--sm" />
            <CalendarYearSelect aria-label={m.year} className="ui-input ui-input--sm" />
          </span>
        ) : (
          <CalendarHeading className="ui-calendar-title" />
        )}
        <span className="ui-row ui-gap-1 ui-row--nowrap">
          <CalendarPrevious className={stepButton} aria-label={m.previousMonth}>
            {arrow('m15 18-6-6 6-6')}
          </CalendarPrevious>
          <CalendarNext className={stepButton} aria-label={m.nextMonth}>
            {arrow('m9 18 6-6-6-6')}
          </CalendarNext>
        </span>
      </div>
      <div className="ui-calendar-months" ref={grids}>
        {Array.from({ length: months }, (_, offset) => (
          <CalendarGrid key={offset} offset={offset} className="ui-calendar-table">
            <CalendarWeekdays>{(index) => <CalendarWeekday index={index} className="ui-calendar-weekday" />}</CalendarWeekdays>
            <CalendarWeeks>
              {(cell) => <CalendarDay value={cell.date} className="ui-day" data-marked={marked?.includes(cell.date) ? '' : undefined} />}
            </CalendarWeeks>
          </CalendarGrid>
        ))}
      </div>
    </>
  );
}

/** One day, a start and an end, or any number of days: what is chosen follows `mode`. */
export type DateChoice =
  | {
      /** What is chosen: `single` (default), one day; `range`, a start and an end (`[start, end]`); `multiple`, any number of days. */
      mode?: 'single';
      value?: string | null; defaultValue?: string | null;
      /** Runs with the new choice, in the shape `mode` gives: the day (an empty string when it is cleared), `[start, end]` or the list of days. */
      onValueChange?: (value: string) => void;
    }
  | { mode: 'range'; value?: [string, string] | null; defaultValue?: [string, string] | null; onValueChange?: (value: [string, string] | null) => void }
  | { mode: 'multiple'; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void };

/** Passes a change on in the shape its mode promises. */
export const dateChange = (choice: DateChoice) => (next: unknown) => {
  if (choice.mode === 'range') choice.onValueChange?.(Array.isArray(next) && next.length === 2 ? [String(next[0]), String(next[1])] : null);
  else if (choice.mode === 'multiple') choice.onValueChange?.(Array.isArray(next) ? next.map(String) : []);
  else choice.onValueChange?.(typeof next === 'string' ? next : '');
};

export type CalendarProps = Omit<ComponentProps<typeof BaseCalendar>, 'className' | 'children' | 'months' | 'mode' | 'value' | 'defaultValue' | 'onValueChange'> &
  DateChoice &
  CalendarLook & {
    /** Sent with the form under this name: one value for each chosen day (a range sends its start and its end). */
    name?: string;
    className?: string;
    /** Under the grid: a legend, a note. */
    children?: ReactNode;
  };

/**
 * A month to pick from. Dates are plain "YYYY-MM-DD" strings. `mode="range"` picks a start and an end (the value is
 * `[start, end]`), `mode="multiple"` any number of days. `min`, `max` and `unavailable` say what cannot be picked;
 * `unavailable` takes dates, `{ from, to }`, `{ weekday: [0, 6] }` or a function. Names follow the page's language.
 */
export function Calendar({ marked, selects, months = 1, name, className, children, mode, value, defaultValue, onValueChange, ...props }: CalendarProps) {
  const locale = useUILocale();
  return (
    <BaseCalendar
      months={months}
      locale={props.locale ?? locale}
      mode={mode}
      value={value}
      defaultValue={defaultValue}
      onValueChange={dateChange({ mode, onValueChange } as DateChoice)}
      className={cn('ui-calendar', months > 1 && 'ui-calendar--wide', className)}
      {...props}
    >
      {(state) => (
        <>
          <CalendarMonths marked={marked} selects={selects} months={months} />
          {children}
          {name ? ([] as string[]).concat(state.value ?? []).map((day) => <input key={day} type="hidden" name={name} value={day} />) : null}
        </>
      )}
    </BaseCalendar>
  );
}
