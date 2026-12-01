import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { Avatar as BaseAvatar, AvatarFallback, AvatarImage } from '@ui-sdk/react/avatar';
import { Meter as BaseMeter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from '@ui-sdk/react/meter';
import { Progress as BaseProgress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from '@ui-sdk/react/progress';
import { Separator as BaseSeparator } from '@ui-sdk/react/separator';
import { TableFrame } from './table-frame';
import { EvenRows } from './even-rows';
import { Toggle as BaseToggle } from '@ui-sdk/react/toggle';
import { cn } from './cn';

type Div = ComponentProps<'div'>;

/** One thing lifted out of the page: an item a person picks or acts on (a room, an order), or one task (a form, a group of settings). Never a card in a card. */
export function Card({ raised, className, ...props }: Div & {
  /** Stands out with the theme's deeper shadow in place of its edge. */
  raised?: boolean;
}) {
  return <div className={cn('ui-card', raised && 'ui-card--raised', className)} {...props} />;
}
/** The top of a Card, holding its title and description */
export function CardHeader({ className, ...props }: Div) {
  return <div className={cn('ui-card-header', className)} {...props} />;
}
/** The heading of a Card */
export function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
  return <h3 className={cn('ui-card-title', className)} {...props} />;
}
/** A quieter line under a Card's title */
export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('ui-card-description', className)} {...props} />;
}
/** The main content of a Card, between its header and footer */
export function CardBody({ className, ...props }: Div) {
  return <div className={cn('ui-card-body', className)} {...props} />;
}
/** The bottom of a Card, holding its price and buttons; in a row of cards the footers line up */
export function CardFooter({ className, ...props }: Div) {
  return <div className={cn('ui-card-footer', className)} {...props} />;
}

export type StatProps = Omit<Div, 'children'> & {
  /** What the number is: "Orders". */
  label: ReactNode;
  value: ReactNode;
  /** A small line under the number: "+12% this week". */
  note?: ReactNode;
  /** A Lucide icon, shown in a soft tile over the label. */
  icon?: ReactNode;
};

/** One number with its label: "Orders / 128 / +12% this week". `icon` (a Lucide icon) sits in a soft tile over it. */
export function Stat({ label, value, note, icon, className, ...props }: StatProps) {
  return (
    <div className={cn('ui-stat', className)} {...props}>
      {icon ? <span className="ui-icon-tile" aria-hidden="true">{icon}</span> : null}
      <span className="ui-stat-label">{label}</span>
      <span className="ui-stat-value">{value}</span>
      {note ? <span className="ui-stat-note">{note}</span> : null}
    </div>
  );
}

export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

export type BadgeProps = ComponentProps<'span'> & {
  /** Its colour: `neutral` (default), `primary`, `success`, `warning`, `danger`, `info` or `outline`. */
  tone?: Tone | 'outline';
  /** Fully round ends, whatever the theme's corners. */
  pill?: boolean;
  /** A small dot in the badge's colour before the word. */
  dot?: boolean;
};

/** A status word on a thing: "Paid", "Draft", "Overdue" */
export function Badge({ tone = 'neutral', pill, dot, className, children, ...props }: BadgeProps) {
  return (
    <span className={cn('ui-badge', tone !== 'neutral' && `ui-badge--${tone}`, pill && 'ui-badge--pill', className)} {...props}>
      {dot ? <span className="ui-dot" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export type AlertProps = Omit<Div, 'title'> & {
  /** Its colour: `neutral` (default), `success`, `warning`, `danger` or `info`. `danger` is read out at once. */
  tone?: Exclude<Tone, 'primary'>;
  /** A bold first line, over the text inside. */
  title?: ReactNode;
};

/** A message that stays on the page until its cause is dealt with: a warning, an error, a note */
export function Alert({ tone = 'neutral', title, className, children, ...props }: AlertProps) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('ui-alert', tone !== 'neutral' && `ui-alert--${tone}`, className)}
      {...props}
    >
      {title ? <div className="ui-alert-title">{title}</div> : null}
      {children ? <div>{children}</div> : null}
    </div>
  );
}

export type AvatarProps = Omit<ComponentProps<typeof BaseAvatar>, 'children' | 'className'> & {
  name: string;
  /** The address of the picture. Left out, or if it fails, the initials of `name` show. */
  src?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

/** A person's picture. Their initials show while it loads, and stay if it fails or there is none. */
export function Avatar({ name, src, size = 'md', className, ...props }: AvatarProps) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
  return (
    <BaseAvatar className={cn('ui-avatar', size !== 'md' && `ui-avatar--${size}`, className)} {...props}>
      {src ? <AvatarImage src={src} alt={name} /> : null}
      <AvatarFallback className="ui-avatar-fallback">
        <span aria-hidden="true">{initials}</span>
        <span className="ui-sr-only">{name}</span>
      </AvatarFallback>
    </BaseAvatar>
  );
}

export type AvatarGroupProps = ComponentProps<'span'>;

/** Avatars side by side, overlapping */
export function AvatarGroup({ className, ...props }: AvatarGroupProps) {
  return <span className={cn('ui-avatar-group', className)} {...props} />;
}

export type ChipProps = ComponentProps<'span'> & {
  /** A hue (0–360) that gives the chip its own colour. Left out, the chip is plain. */
  tone?: number;
  size?: 'sm' | 'md';
};

/** A pill for a category or a tag, with an optional icon. For a filter the person can press, use <ChipButton>. */
export function Chip({ tone, size = 'md', className, style, ...props }: ChipProps) {
  return (
    <span
      className={cn('ui-chip', tone !== undefined && 'ui-chip--tone', size === 'sm' && 'ui-chip--sm', className)}
      style={tone !== undefined ? { ...style, ['--tone' as string]: tone } : style}
      {...props}
    />
  );
}

export type ChipButtonProps = Omit<ComponentProps<typeof BaseToggle>, 'className' | 'style'> & {
  /** A hue (0–360) that gives the chip its own colour. Left out, the chip is plain. */
  tone?: number;
  size?: 'sm' | 'md';
  className?: string;
  style?: CSSProperties;
};

/** A chip that is a button: a filter that is on (`pressed`) or off. `onPressedChange` runs when it is pressed. */
export function ChipButton({ tone, size = 'md', className, style, ...props }: ChipButtonProps) {
  return (
    <BaseToggle
      className={cn('ui-chip', tone !== undefined && 'ui-chip--tone', size === 'sm' && 'ui-chip--sm', className)}
      style={tone !== undefined ? { ...style, ['--tone' as string]: tone } : style}
      {...props}
    />
  );
}

/** A row of <Cell>s: small facts side by side under a figure or a title */
export function Cells({ className, ...props }: Div) {
  return (
    <EvenRows least={7.5}>
      <div className={cn('ui-cells', className)} {...props} />
    </EvenRows>
  );
}

export type CellProps = Omit<Div, 'children'> & {
  /** The small name over the value: "Guests". */
  label: ReactNode;
  children: ReactNode;
};

/** One small fact in a row of Cells: a label over its value */
export function Cell({ label, className, children, ...props }: CellProps) {
  return (
    <div className={cn('ui-cell', className)} {...props}>
      <span className="ui-cell-label ui-truncate">{label}</span>
      <span className="ui-truncate">{children}</span>
    </div>
  );
}

/** A quieter panel inside a card, for a second group of content */
export function Inset({ className, ...props }: Div) {
  return <div className={cn('ui-inset', className)} {...props} />;
}

/** One very large, light number: the main fact of a card */
export function Figure({ size = 'lg', className, ...props }: ComponentProps<'p'> & { size?: 'sm' | 'lg' }) {
  return <p className={cn('ui-figure', size === 'sm' && 'ui-figure--sm', className)} {...props} />;
}

export type BarsProps = Omit<Div, 'children'> & {
  /** One number per bar. The tallest fills the height. */
  values: number[];
  /** Index of the bar in the brand colour; `last` by default, `none` for no highlight. */
  highlight?: number | 'last' | 'none';
  /** Draw the other bars as hatched outlines. */
  hatch?: boolean;
  /** What the chart shows, for screen readers. */
  label: string;
  /** A short name under each bar: "M", "Jan". */
  labels?: ReactNode[];
};

/** A small bar chart */
export function Bars({ values, highlight = 'last', hatch, label, labels, className, ...props }: BarsProps) {
  const max = Math.max(1, ...values);
  const marked = highlight === 'last' ? values.length - 1 : highlight === 'none' ? -1 : highlight;
  const bars = (
    <div role="img" aria-label={label} className={cn('ui-bars', className)} {...props}>
      {values.map((v, i) => (
        <span
          key={i}
          className={cn('ui-bar', i === marked ? 'ui-bar--primary' : hatch && 'ui-hatch')}
          style={{ ['--value' as string]: (Math.max(0, v) / max) * 100 }}
        />
      ))}
    </div>
  );
  if (!labels) return bars;
  return (
    <div className="ui-bars-chart">
      {bars}
      <div className="ui-bars-labels" aria-hidden="true">
        {labels.map((l, i) => <span key={i}>{l}</span>)}
      </div>
    </div>
  );
}

export type SeparatorProps = Omit<ComponentProps<typeof BaseSeparator>, 'className' | 'orientation'> & {
  /** An upright line, between things in a row, in place of a flat one. */
  vertical?: boolean;
  className?: string;
};

/** A line between two groups. `decorative` when it is only for looks. */
export function Separator({ vertical, className, ...props }: SeparatorProps) {
  return <BaseSeparator orientation={vertical ? 'vertical' : 'horizontal'} className={cn('ui-separator', vertical && 'ui-separator--vertical', className)} {...props} />;
}

/** A grey shape that stands in for content while it loads; size it like what it replaces */
export function Skeleton({ className, ...props }: ComponentProps<'span'>) {
  return <span aria-hidden="true" className={cn('ui-skeleton', className)} {...props} />;
}

export { Spinner } from './spinner';

type Gauge = {
  /** A name shown above the bar. Without one, give it an `aria-label`. */
  label?: ReactNode;
  /** Shows the value as text next to the name: "60%". */
  showValue?: boolean;
  className?: string;
};

export type ProgressProps = Omit<ComponentProps<typeof BaseProgress>, 'children' | 'className'> & Gauge;

/** How far a task has come: an upload, an export. Leave `value` out while that is not known yet. */
export function Progress({ value = null, label, showValue, className, ...props }: ProgressProps) {
  return (
    <BaseProgress value={value} className={cn('ui-gauge', className)} {...props}>
      {label ? <ProgressLabel className="ui-gauge-label">{label}</ProgressLabel> : null}
      {showValue ? <ProgressValue className="ui-gauge-value" /> : null}
      <ProgressTrack className="ui-gauge-track">
        <ProgressIndicator className="ui-gauge-fill" />
      </ProgressTrack>
    </BaseProgress>
  );
}

export type MeterProps = Omit<ComponentProps<typeof BaseMeter>, 'children' | 'className'> & Gauge & {
  /** From where the bar warns (amber) and where it is critical (red), in the value's own unit. */
  warnFrom?: number;
  /** From where the bar is critical (red), in the value's own unit. */
  dangerFrom?: number;
};

/** A reading within a known range: storage used, seats taken, a quota. Not for a task under way: that is <Progress>. */
export function Meter({ label, showValue, warnFrom, dangerFrom, className, ...props }: MeterProps) {
  const level = dangerFrom !== undefined && props.value >= dangerFrom ? 'danger' : warnFrom !== undefined && props.value >= warnFrom ? 'warning' : undefined;
  return (
    <BaseMeter className={cn('ui-gauge', className)} data-level={level} {...props}>
      {label ? <MeterLabel className="ui-gauge-label">{label}</MeterLabel> : null}
      {showValue ? <MeterValue className="ui-gauge-value" /> : null}
      <MeterTrack className="ui-gauge-track">
        <MeterIndicator className="ui-gauge-fill" />
      </MeterTrack>
    </BaseMeter>
  );
}

export type EmptyProps = Omit<Div, 'title'> & {
  /** What is empty: "No bookings yet". */
  title: ReactNode;
  /** A line under the title saying what to do. */
  text?: ReactNode;
  /** An icon above the title, shown in a soft tile. */
  icon?: ReactNode;
  /** A solid box in place of the dashed outline: for an empty state that stands on a picture or a painted pattern, where words on the picture itself cannot be read. */
  solid?: boolean;
};

/** What a list shows when there is nothing in it yet. Put the first action inside. */
export function Empty({ title, text, icon, solid, className, children, ...props }: EmptyProps) {
  return (
    <div className={cn('ui-empty', solid && 'ui-empty--solid', className)} {...props}>
      {icon ? <span className="ui-icon-tile">{icon}</span> : null}
      <div className="ui-empty-title">{title}</div>
      {text ? <p className="ui-empty-text">{text}</p> : null}
      {children}
    </div>
  );
}

/**
 * A table. Use plain <thead>, <tr>, <th>, <td> inside. Where its columns do not fit (a phone), each row becomes a block:
 * the first cell is its title, the others sit under it with their column's name. With `scroll` it keeps its columns
 * and scrolls sideways instead: for a table read down its columns (sorting, many figures).
 */
export function Table({ className, scroll, ...props }: ComponentProps<'table'> & {
  /** Keeps its columns where they do not fit and scrolls sideways, in place of turning rows into blocks. */
  scroll?: boolean;
}) {
  return (
    <TableFrame scroll={scroll}>
      <table className={cn('ui-table', className)} {...props} />
    </TableFrame>
  );
}

/**
 * A key or a shortcut written in a sentence
 * @example <Kbd>⌘K</Kbd>
 */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return <kbd className={cn('ui-kbd', className)} {...props} />;
}
