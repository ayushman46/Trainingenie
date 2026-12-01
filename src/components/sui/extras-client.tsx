'use client';
import { useEffect, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { Button as BaseButton } from '@ui-sdk/react/button';
import { DateInput as BaseDateInput } from '@ui-sdk/react/date-input';
import { DatePicker as PickerRoot, DatePickerClear, DatePickerContent, DatePickerInput, DatePickerPreset, DatePickerTrigger } from '@ui-sdk/react/date-picker';
import { TimeInput as BaseTimeInput } from '@ui-sdk/react/time-input';
import { Command, CommandEmpty, CommandInput, CommandItem as CommandRow, CommandList } from '@ui-sdk/react/command';
import { Dialog, DialogBackdrop, DialogContent } from '@ui-sdk/react/dialog';
import { HoverCard as HoverCardRoot, HoverCardContent, HoverCardTrigger } from '@ui-sdk/react/hover-card';
import { OTPInput, OTPInputGroup, OTPInputSlot } from '@ui-sdk/react/otp-input';
import { Popover, PopoverContent, PopoverTrigger } from '@ui-sdk/react/popover';
import { CalendarMonths, dateChange, type CalendarLook } from './calendar';
import { buttonClass, type ButtonStyle } from './button';
import { cn } from './cn';
import { useFieldLink } from './field-link';
import { useMessages, useUILocale } from './messages';

export type HoverCardProps = {
  /** What shows in the card: a short summary of what the link leads to. */
  content: ReactNode;
  /** The link the card belongs to. */
  children: ReactElement<Record<string, unknown>>;
};

/** A small card that opens when a link is hovered or focused: a person, a record. Never the only way to reach the information. */
export function HoverCard({ content, children }: HoverCardProps) {
  // The card is put at the end of the page, not beside its link: a link usually sits in a sentence, where a card may not go.
  const [page, setPage] = useState<HTMLElement | null>(null);
  useEffect(() => setPage(document.body), []);
  return (
    <HoverCardRoot>
      <HoverCardTrigger render={children} />
      <HoverCardContent container={page} collisionPadding={5} sideOffset={8} className="ui-popup ui-popover">
        {content}
      </HoverCardContent>
    </HoverCardRoot>
  );
}

type PickerValue = string | [string, string];

/** One day, or a start and an end: what is chosen follows `mode`. */
type PickerChoice =
  | {
      /** What is chosen: `single` (default), one day, or `range`, a start and an end (`[start, end]`) in two fields. */
      mode?: 'single';
      value?: string | null; defaultValue?: string | null;
      /** Runs with the new choice, in the shape `mode` gives: the day (an empty string when it is cleared) or `[start, end]`. */
      onValueChange?: (value: string) => void;
    }
  | { mode: 'range'; value?: [string, string] | null; defaultValue?: [string, string] | null; onValueChange?: (value: [string, string] | null) => void };

export type DatePickerProps = Omit<ComponentProps<typeof PickerRoot>, 'className' | 'children' | 'months' | 'mode' | 'value' | 'defaultValue' | 'onValueChange'> &
  PickerChoice &
  CalendarLook & {
    /** Shown while the field is empty. In range mode, for the start. */
    placeholder?: string;
    /** In range mode: shown while the end field is empty. */
    endPlaceholder?: string;
    /** In range mode: the end field's name for screen readers; "End date" (in the app's language) by default. */
    endLabel?: string;
    /** A button that empties the field. */
    clearable?: boolean;
    /** Ready-made choices under the calendar: "Today", "Last 7 days". The tool works out the dates. */
    presets?: Array<{ label: ReactNode; value: PickerValue }>;
    id?: string;
    className?: string;
    'aria-label'?: string;
  };

const fieldButton = 'ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm';

/**
 * A field to type a date in, with a calendar to pick it from. The value is "YYYY-MM-DD"; `mode="range"` gives a field
 * for each end and the value `[start, end]`. On a phone the calendar comes up as a sheet (`presentation="auto"`).
 * `name` sends it with the form.
 */
export function DatePicker({ placeholder, endPlaceholder, endLabel, clearable, presets, marked, selects, months, id, className, 'aria-label': label, mode, value, defaultValue, onValueChange, today: todayProp, ...props }: DatePickerProps) {
  const m = useMessages();
  const locale = useUILocale();
  endLabel = endLabel ?? m.endDate;
  // The calendar hangs from the whole field, not from the input alone.
  const [group, setGroup] = useState<HTMLDivElement | null>(null);
  // Today is read in the browser, once the field is on the page: reading the clock while the page is drawn on the
  // server stops a prerendered page (Next.js cacheComponents). The calendar is closed until then, so nothing shows it.
  const [today, setToday] = useState(todayProp ?? '1970-01-01');
  useEffect(() => {
    if (todayProp) return setToday(todayProp);
    const d = new Date();
    setToday(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
  }, [todayProp]);
  return (
    <PickerRoot locale={props.locale ?? locale} today={today} months={months} mode={mode} value={value} defaultValue={defaultValue} onValueChange={dateChange({ mode, onValueChange } as Parameters<typeof dateChange>[0])} {...props}>
      <div ref={setGroup} className={cn('ui-input-group ui-date-picker', className)}>
        <DatePickerInput id={id} aria-label={label} placeholder={placeholder} />
        {mode === 'range' ? (
          <>
            <span className="ui-subtle" aria-hidden="true">–</span>
            <DatePickerInput end aria-label={endLabel} placeholder={endPlaceholder} />
          </>
        ) : null}
        {clearable ? (
          <DatePickerClear className={fieldButton} aria-label={m.clearDate}>
            <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </DatePickerClear>
        ) : null}
        <DatePickerTrigger className={fieldButton} aria-label={m.openCalendar}>
          <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 2v4" />
            <path d="M16 2v4" />
            <rect width="18" height="18" x="3" y="4" rx="2" />
            <path d="M3 10h18" />
          </svg>
        </DatePickerTrigger>
      </div>
      <DatePickerContent anchor={group} collisionPadding={5} align="start" sideOffset={6} className="ui-popup ui-popover">
        <div className={cn('ui-calendar', (months ?? 1) > 1 && 'ui-calendar--wide')}>
          <CalendarMonths marked={marked} selects={selects} months={months} />
          {presets?.length ? (
            <div className="ui-row ui-gap-1">
              {presets.map((preset, i) => (
                <DatePickerPreset key={i} value={preset.value} className="ui-btn ui-btn--sm">
                  {preset.label}
                </DatePickerPreset>
              ))}
            </div>
          ) : null}
        </div>
      </DatePickerContent>
    </PickerRoot>
  );
}

type Cls<P> = Omit<P, 'className' | 'children'> & { className?: string };

/**
 * A date typed one part at a time (day, month, year), in the order the person's language writes it: for dates people
 * know by heart, like a birthday. `granularity="minute"` adds the time: the value is then "2026-11-02T14:30".
 */
export function DateInput({ className, ...props }: Cls<ComponentProps<typeof BaseDateInput>>) {
  return <BaseDateInput className={cn('ui-input-group ui-segments', className)} {...props} />;
}

/** A time of day typed one part at a time, on the clock the person's language uses. The value is "14:30". */
export function TimeInput({ className, ...props }: Cls<ComponentProps<typeof BaseTimeInput>>) {
  return <BaseTimeInput className={cn('ui-input-group ui-segments', className)} {...props} />;
}

export type CodeInputProps = Omit<ComponentProps<typeof OTPInput>, 'className' | 'children' | 'maxLength'> & {
  /** How many characters the code has. */
  length?: number;
  className?: string;
};

/** A code typed one character per box: a verification code, a PIN. Pasting fills all boxes. */
export function CodeInput({ length = 6, className, 'aria-label': label, ...props }: CodeInputProps) {
  const m = useMessages();
  // In a Field its label names the code; alone, "Code" (or the aria-label given).
  const link = useFieldLink({ id: props.id, 'aria-label': label ?? m.code });
  return (
    <OTPInput maxLength={length} {...props} {...link}>
      <OTPInputGroup className={cn('ui-code-input', className)}>
        {Array.from({ length }, (_, i) => (
          <OTPInputSlot key={i} index={i} />
        ))}
      </OTPInputGroup>
    </OTPInput>
  );
}

export type CopyButtonProps = Omit<ComponentProps<typeof BaseButton>, 'children' | 'className' | 'onClick'> & ButtonStyle & {
  className?: string;
  onClick?: () => void;
  /** The text that is copied. */
  text: string;
  children?: ReactNode;
  /** Shown for a moment after copying. */
  copied?: ReactNode;
};

/** Copies a text (a link, a code, a command) and says so */
export function CopyButton({ text, children, copied, variant, size, icon, block, className, onClick, ...props }: CopyButtonProps) {
  const m = useMessages();
  children = children ?? m.copy;
  copied = copied ?? m.copied;
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <BaseButton
      type="button"
      className={buttonClass({ variant, size, icon, block }, className)}
      onClick={async () => {
        onClick?.();
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setDone(false), 1500);
        } catch {
          /* The browser refused: nothing was copied, so nothing is claimed. */
        }
      }}
      {...props}
    >
      <span aria-live="polite">{done ? copied : children}</span>
    </BaseButton>
  );
}

export type CommandItem = {
  id: string;
  label: string;
  /** A second, quieter word: a section, a shortcut. */
  hint?: string;
  /** More words it is found by, never shown: another name for it, what people call it. */
  keywords?: string[];
  /** Where it goes, for a link. */
  href?: string;
  onSelect?: () => void;
};

export type CommandPaletteProps = {
  /** The pages and actions to search: each an `id`, a `label`, and an `href` to go to or an `onSelect` to run. */
  items: CommandItem[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  /** Shown when nothing matches. */
  empty?: ReactNode;
  /** Opens with ⌘K (Ctrl K on Windows). On by default. */
  hotkey?: boolean;
};

/** Search for a page or an action and run it from the keyboard. Put it once in the layout. */
export function CommandPalette({ items, open, onOpenChange, placeholder, empty, hotkey = true }: CommandPaletteProps) {
  const m = useMessages();
  placeholder = placeholder ?? m.searchPlaceholder;
  empty = empty ?? m.nothingFound;
  const [inner, setInner] = useState(false);
  const isOpen = open ?? inner;
  const setOpen = (next: boolean) => {
    setInner(next);
    onOpenChange?.(next);
  };
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!isOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const run = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    setOpen(false);
    item.onSelect?.();
    if (item.href) window.location.assign(item.href);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(next) => setOpen(next)}>
      <DialogBackdrop className="ui-backdrop" />
      <DialogContent className="ui-dialog ui-command" aria-label={m.search}>
        <Command onAction={run} filter="contains">
          <div className="ui-command-input">
            <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <CommandInput aria-label={placeholder} placeholder={placeholder} />
            <kbd className="ui-kbd">esc</kbd>
          </div>
          <CommandEmpty className="ui-menu-empty">{empty}</CommandEmpty>
          <CommandList className="ui-command-list">
            {items.map((item) => (
              <CommandRow key={item.id} value={item.id} label={item.label} keywords={item.hint || item.keywords ? [...(item.hint ? [item.hint] : []), ...(item.keywords ?? [])] : undefined} className="ui-menu-item">
                {item.label}
                {item.hint ? <span className="ui-menu-shortcut">{item.hint}</span> : null}
              </CommandRow>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
