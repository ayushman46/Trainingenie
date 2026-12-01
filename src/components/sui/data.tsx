import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { Timeline as BaseTimeline, TimelineDescription, TimelineItem as BaseTimelineItem, TimelineTime, TimelineTitle } from '@ui-sdk/react/timeline';
import { cn } from './cn';

export type TimelineProps = Omit<ComponentProps<typeof BaseTimeline>, 'className'> & { className?: string };

/** What happened, newest first or oldest first: a list of <TimelineItem>. One tab stop; the arrow keys move between events. Name it: `aria-label="Activity"`. */
export function Timeline({ className, ...props }: TimelineProps) {
  return <BaseTimeline className={cn('ui-timeline', className)} {...props} />;
}

export type TimelineItemProps = Omit<ComponentProps<typeof BaseTimelineItem>, 'title' | 'className' | 'children'> & {
  /** What happened: "Order shipped". */
  title: ReactNode;
  /** When it happened, in words. */
  time?: ReactNode;
  /** The same moment for machines: "2026-11-10T14:32". */
  dateTime?: string;
  /** Marks the step that is happening now. The same as `status="current"`. */
  current?: boolean;
  className?: string;
  children?: ReactNode;
};

/** One event. `status` ("complete", "current", "upcoming") is for a process with steps, like an order. */
export function TimelineItem({ title, time, dateTime, current, status, className, children, ...props }: TimelineItemProps) {
  return (
    <BaseTimelineItem status={status ?? (current ? 'current' : undefined)} className={cn('ui-timeline-item', className)} {...props}>
      <TimelineTitle className="ui-timeline-title">{title}</TimelineTitle>
      {children ? <TimelineDescription className="ui-small ui-muted">{children}</TimelineDescription> : null}
      {time ? (
        <TimelineTime dateTime={dateTime} className="ui-timeline-time">
          {time}
        </TimelineTime>
      ) : null}
    </BaseTimelineItem>
  );
}

export type DescriptionListProps = Omit<ComponentProps<'dl'>, 'children'> & {
  /** `icon` (a Lucide icon) goes before the name: a phone, a pin, a clock. */
  items: Array<{ label: ReactNode; value: ReactNode; icon?: ReactNode }>;
  /** Without the lines between the rows: a few short facts in a card. */
  plain?: boolean;
};

/** Facts about one thing: name on the left, value on the right, a hairline between the rows */
export function DescriptionList({ items, plain, className, ...props }: DescriptionListProps) {
  return (
    <dl className={cn('ui-dl', plain && 'ui-dl--plain', className)} {...props}>
      {items.map((item, i) => (
        <div key={i} className="ui-dl-row">
          <dt>
            {item.icon ? <span className="ui-dl-icon" aria-hidden="true">{item.icon}</span> : null}
            {item.label}
          </dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export type RingProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** 0–100. */
  value: number;
  size?: 'md' | 'lg';
  /** What the ring measures, for screen readers. */
  label: string;
  /** Shown in the middle; the rounded value with % when left out. */
  children?: ReactNode;
};

/** A ring that fills up: a share, a progress, a score */
export function Ring({ value, size = 'md', label, className, style, children, ...props }: RingProps) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <span
      role="img"
      aria-label={`${label}: ${Math.round(v)}%`}
      className={cn('ui-ring', size === 'lg' && 'ui-ring--lg', className)}
      style={{ ...style, ['--value' as string]: v } as CSSProperties}
      {...props}
    >
      <span>{children ?? `${Math.round(v)}%`}</span>
    </span>
  );
}

export type SparklineProps = Omit<ComponentProps<'svg'>, 'children' | 'values'> & {
  /** The numbers, oldest first; the line runs from the lowest to the highest. */
  values: number[];
  /** Fill the area under the line. */
  area?: boolean;
  /** What the line shows, for screen readers. */
  label: string;
};

/** A small line chart, for a trend next to a number */
export function Sparkline({ values, area = true, label, className, ...props }: SparklineProps) {
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const step = values.length > 1 ? 100 / (values.length - 1) : 0;
  const points = values.map((v, i) => `${(i * step).toFixed(2)},${(95 - ((v - min) / span) * 90).toFixed(2)}`);
  const line = `M${points.join(' L')}`;
  return (
    <svg role="img" aria-label={label} viewBox="0 0 100 100" preserveAspectRatio="none" className={cn('ui-sparkline', className)} {...props}>
      {area ? <path className="ui-sparkline-area" d={`${line} L100,100 L0,100 Z`} /> : null}
      <path className="ui-sparkline-line" d={line} />
    </svg>
  );
}

/** A block of code or a command */
export function Pre({ className, ...props }: ComponentProps<'pre'>) {
  return <pre className={cn('ui-pre', className)} {...props} />;
}
