'use client';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import {
  Popover as Root,
  PopoverClose as Close,
  PopoverContent as Content,
  PopoverDescription as Description,
  PopoverTitle as Title,
  PopoverTrigger as Trigger,
} from '@ui-sdk/react/popover';
import { Tooltip as TipRoot, TooltipContent as TipContent, TooltipTrigger as TipTrigger } from '@ui-sdk/react/tooltip';
import { cn } from './cn';

type Side = 'top' | 'bottom' | 'left' | 'right';
type Align = 'start' | 'center' | 'end';
type Cls<P> = Omit<P, 'className'> & { className?: string };

/** A small panel that opens from a button and holds content or controls: a filter, a short form, details */
export const Popover = Root;
/** The element that opens the Popover; give it a Button through `render` */
export const PopoverTrigger = Trigger;
/** A button inside a Popover that closes it */
export const PopoverClose = Close;

export type PopoverContentProps = Cls<ComponentProps<typeof Content>> & {
  /** Which side of the trigger it opens on: `bottom` (default), `top`, `left` or `right`. */
  side?: Side;
  /** How it lines up with the trigger: `start`, `center` (default) or `end`. */
  align?: Align;
};

/** The panel of a Popover, placed next to its trigger */
export function PopoverContent({ side = 'bottom', align = 'center', className, ...props }: PopoverContentProps) {
  return <Content collisionPadding={5} side={side} align={align} sideOffset={6} className={cn('ui-popup ui-popover', className)} {...props} />;
}

/** The heading of a Popover, read out as its name */
export function PopoverTitle({ className, ...props }: Cls<ComponentProps<typeof Title>>) {
  return <Title className={cn('ui-popover-title', className)} {...props} />;
}
/** A line of text under a Popover's title, read out as its description */
export function PopoverDescription({ className, ...props }: Cls<ComponentProps<typeof Description>>) {
  return <Description className={cn('ui-popover-description', className)} {...props} />;
}

export type TooltipProps = {
  /** The short text shown on hover and focus. */
  content: ReactNode;
  /** Which side of the element it shows on: `top` (default), `bottom`, `left` or `right`. */
  side?: Side;
  /**
   * How long, in ms, the pointer rests before the first tooltip opens (the next ones open at once). 600 by default; a
   * short one (about 150) where people sweep across many things to read their names, like a grid of icons.
   */
  delay?: number;
  /** The element the tooltip describes: one button or link. */
  children: ReactElement<Record<string, unknown>>;
};

/** A short hint for an icon button. Never put information only in a tooltip: phones have no hover. */
export function Tooltip({ content, side = 'top', delay, children }: TooltipProps) {
  return (
    <TipRoot delay={delay}>
      <TipTrigger render={children} />
      <TipContent collisionPadding={5} side={side} sideOffset={6} className="ui-tooltip">
        {content}
      </TipContent>
    </TipRoot>
  );
}

/** Kept so older code still works: tooltips now open at once after the first by themselves */
export function TooltipProvider({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}
