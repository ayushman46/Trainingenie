'use client';
import { useId, type ComponentProps, type ReactNode } from 'react';
import { Tabs as Root, TabsList as List, TabsPanel as Panel, TabsTab } from '@ui-sdk/react/tabs';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import {
  Accordion as AccordionRoot,
  AccordionHeader,
  AccordionItem as Item,
  AccordionPanel,
  AccordionTrigger,
} from '@ui-sdk/react/accordion';
import { cn } from './cn';

type Cls<P> = Omit<P, 'className'> & { className?: string };

/** Views of one thing that share a place, one shown at a time. Holds a TabsList and a TabsPanel for each tab. */
export function Tabs({ className, ...props }: Cls<ComponentProps<typeof Root>>) {
  return <Root className={cn('ui-tabs', className)} {...props} />;
}
/** The row of tabs at the top of Tabs */
export function TabsList({ variant = 'line', className, ...props }: Cls<ComponentProps<typeof List>> & {
  /** Its look: `line` (default), or `pills`, the round style. */
  variant?: 'line' | 'pills';
}) {
  return <List className={cn('ui-tabs-list', variant === 'pills' && 'ui-tabs-list--pills', className)} {...props} />;
}
/** One tab in a TabsList; its `value` matches the TabsPanel it shows */
export function Tab({ className, ...props }: Cls<ComponentProps<typeof TabsTab>>) {
  return <TabsTab className={cn('ui-tab', className)} {...props} />;
}
/** The content of one tab in Tabs, shown when the Tab with the same `value` is chosen */
export function TabsPanel({ className, ...props }: Cls<ComponentProps<typeof Panel>>) {
  return <Panel className={cn('ui-tabs-panel', className)} {...props} />;
}

export type SegmentedProps = {
  /** The choices, in order: each a `value` and the `label` shown (text or an icon). */
  items: Array<{ value: string; label: ReactNode }>;
  value: string;
  onValueChange: (value: string) => void;
  'aria-label': string;
  className?: string;
};

/** Two to five choices side by side, one always chosen (a view switch, a period) */
export function Segmented({ items, value, onValueChange, className, ...aria }: SegmentedProps) {
  return (
    <SegmentedControl
      value={value}
      onValueChange={(next) => {
        if (typeof next === 'string') onValueChange(next);
      }}
      className={cn('ui-segmented', className)}
      {...aria}
    >
      {items.map((item) => (
        <SegmentedControlItem key={item.value} value={item.value} className="ui-segmented-item">
          {typeof item.label === 'string' ? <span className="ui-segmented-label">{item.label}</span> : item.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}

/** Sections that open and close under their titles, for long content people scan: questions and answers, settings groups */
export function Accordion({ className, ...props }: Cls<ComponentProps<typeof AccordionRoot>>) {
  return <AccordionRoot className={cn('ui-accordion', className)} {...props} />;
}

export type AccordionItemProps = Omit<Cls<ComponentProps<typeof Item>>, 'title' | 'value' | 'children'> & {
  /** The text on the row that opens and closes the section. */
  title: ReactNode;
  /** Names the item, to open it from code. Left out, it gets one of its own. */
  value?: string;
  children?: ReactNode;
};

/** One section of an Accordion: its title and the content that opens under it */
export function AccordionItem({ title, value, className, children, ...props }: AccordionItemProps) {
  const own = useId();
  return (
    <Item value={value ?? own} className={cn('ui-accordion-item', className)} {...props}>
      <AccordionHeader className="ui-accordion-header">
        <AccordionTrigger className="ui-accordion-trigger">{title}</AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel keepMounted className="ui-accordion-panel">
        <div className="ui-accordion-content">{children}</div>
      </AccordionPanel>
    </Item>
  );
}
