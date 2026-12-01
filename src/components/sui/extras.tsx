'use client';
import { Children, type ComponentProps, type CSSProperties, type ReactNode } from 'react';
import { Button as BaseButton } from '@ui-sdk/react/button';
import {
  Carousel as BaseCarousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from '@ui-sdk/react/carousel';
import { Collapsible as BaseCollapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible';
import { Rating as BaseRating, RatingItem } from '@ui-sdk/react/rating';
import { ScrollArea as BaseScrollArea, ScrollAreaContent, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from '@ui-sdk/react/scroll-area';
import { Toggle as BaseToggle, ToggleGroup as BaseToggleGroup } from '@ui-sdk/react/toggle';
import { cn } from './cn';
import { EvenRows } from './even-rows';
import { buttonClass, type ButtonStyle } from './button';
import { useMessages, useUILocale } from './messages';

type Div = ComponentProps<'div'>;

/** Buttons joined into one control. Give the group an `aria-label`. */
export function ButtonGroup({ className, ...props }: Div) {
  const group = <div role="group" className={cn('ui-btn-group', className)} {...props} />;
  return wraps(className) ? <EvenRows>{group}</EvenRows> : group;
}

const wraps = (className?: string) => !!className && /(^|\s)ui-btn-group--wrap(\s|$)/.test(className);


export type ToggleProps = Omit<ComponentProps<typeof BaseToggle>, 'className'> & ButtonStyle & { className?: string };

/** A button that stays on or off: pin, mute, bold. Pass `pressed` and `onPressedChange` to control it, or `defaultPressed`. */
export function Toggle({ variant, size, icon, block, className, ...props }: ToggleProps) {
  return <BaseToggle className={buttonClass({ variant, size, icon, block }, className)} {...props} />;
}

export type ToggleGroupProps = Omit<ComponentProps<typeof BaseToggleGroup<string>>, 'className'> & { className?: string };

/**
 * Toggles that share one value: text styles, a view switcher. Give each <Toggle> a `value`; the group's value lists the
 * pressed ones. One at a time unless `multiple`. One tab stop; the arrow keys move between them. Name it with `aria-label`.
 */
export function ToggleGroup({ className, ...props }: ToggleGroupProps) {
  const group = <BaseToggleGroup className={cn('ui-btn-group', className)} {...props} />;
  return wraps(className) ? <EvenRows>{group}</EvenRows> : group;
}

/** The small "×" inside a <Chip> that takes it away. Say what it removes in `aria-label`. */
export function ChipRemove({ className, type = 'button', children: _icon, ...props }: Omit<ComponentProps<typeof BaseButton>, 'className' | 'children'> & { className?: string; children?: ReactNode }) {
  return (
    <BaseButton type={type} className={cn('ui-chip-remove', className)} {...props}>
      <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    </BaseButton>
  );
}

export type CollapsibleProps = Omit<ComponentProps<typeof BaseCollapsible>, 'title' | 'className' | 'children'> & {
  /** The text on the row that opens and closes it: "Advanced options". */
  title: ReactNode;
  /** Lets the browser's find-in-page match text inside while it is closed, and open it. */
  findable?: boolean;
  className?: string;
  children?: ReactNode;
};

/** One thing that opens and closes ("Advanced options"). For several in a list, use <Accordion>. */
export function Collapsible({ title, findable, className, children, ...props }: CollapsibleProps) {
  return (
    <BaseCollapsible className={cn('ui-collapsible', className)} {...props}>
      <CollapsibleTrigger className="ui-collapsible-trigger">{title}</CollapsibleTrigger>
      <CollapsiblePanel keepMounted hiddenUntilFound={findable} className="ui-collapsible-panel">
        <div className="ui-collapsible-content">{children}</div>
      </CollapsiblePanel>
    </BaseCollapsible>
  );
}

export type RatingProps = Omit<ComponentProps<typeof BaseRating>, 'className' | 'children' | 'aria-label' | 'onValueChange'> & {
  /** What is rated, for screen readers. */
  label: string;
  /** Runs with the new score; with 0 when it is cleared (`deselectable`). */
  onValueChange?: (value: number) => void;
  className?: string;
};

/**
 * Stars to give a score, or to show one (`readOnly`, where any number shows, like 4.2). `step={0.5}` for half stars,
 * `max` for how many. `name` sends it with the form.
 */
export function Rating({ label, onValueChange, className, ...props }: RatingProps) {
  // Read-only, it is a picture of the score: the SDK's hidden buttons inside an image confuse screen readers.
  if (props.readOnly) {
    const max = props.max ?? 5;
    const value = Number(props.value ?? props.defaultValue ?? 0);
    return (
      <div role="img" aria-label={label} className={cn('ui-rating', className)} data-slot="rating" data-readonly="">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className="ui-rating-star" data-slot="rating-item" style={{ position: 'relative', ['--rating-fill' as string]: Math.max(0, Math.min(1, value - i)) }} />
        ))}
      </div>
    );
  }
  return (
    <BaseRating aria-label={label} onValueChange={(next) => onValueChange?.(next ?? 0)} className={cn('ui-rating', className)} {...props}>
      <RatingItem className="ui-rating-star" />
    </BaseRating>
  );
}

export type CarouselProps = Omit<ComponentProps<typeof BaseCarousel>, 'className' | 'children' | 'style'> & {
  /** The width of one item: "80%", "18rem". */
  item?: string;
  /** Previous and next buttons under the row. */
  controls?: boolean;
  /** A dot for each page. */
  indicators?: boolean;
  /**
   * Let the row run past the padding of the box it sits in, to its edges, instead of being cut at the padding line.
   * The first item still lines up with the text. Inside a card or a dialog it always does this, by itself; use `bleed`
   * for any other box, with its padding as a length ("var(--ui-pad-lg)", "2rem").
   */
  bleed?: boolean | string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

const arrowIcon = (d: string) => (
  <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

/**
 * A row to swipe through. Each child is one item. It swipes, drags with a mouse (an open hand shows it can) and scrolls like any row, pages with the arrow keys, and can
 * show buttons (`controls`), dots (`indicators`), go round (`loop`) or turn by itself (`defaultPlaying`). Name it: `aria-label="Photos"`.
 */
export function Carousel({ item, controls, indicators, bleed, className, style, children, 'aria-label': named, ...props }: CarouselProps) {
  const m = useMessages();
  const label = named ?? m.gallery;
  const slides = Children.toArray(children);
  const vars: Record<string, string> = {};
  if (item) vars['--item'] = item;
  if (typeof bleed === 'string') vars['--bleed'] = bleed;
  return (
    <BaseCarousel
      aria-label={label}
      className={cn('ui-carousel-root', bleed && 'ui-carousel-root--bleed', className)}
      style={{ ...style, ...vars } as CSSProperties}
      {...props}
    >
      <CarouselViewport className="ui-carousel-viewport" aria-label={label}>
        <CarouselContent className="ui-carousel">
          {slides.map((slide, i) => (
            <CarouselItem key={i} className="ui-carousel-item">
              {slide}
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      {controls || indicators ? (
        <div className="ui-carousel-bar">
          {indicators ? (
            <CarouselIndicatorGroup aria-label={m.choosePage} className="ui-carousel-dots">
              {slides.map((_, i) => (
                <CarouselIndicator key={i} page={i + 1} aria-label={m.page(i + 1)} className="ui-carousel-dot" />
              ))}
            </CarouselIndicatorGroup>
          ) : null}
          {controls ? (
            <span className="ui-row ui-gap-1 ui-row--nowrap">
              <CarouselPrevious aria-label={m.previous} className="ui-btn ui-btn--icon ui-btn--sm ui-carousel-arrow">
                {arrowIcon('m15 18-6-6 6-6')}
              </CarouselPrevious>
              <CarouselNext aria-label={m.next} className="ui-btn ui-btn--icon ui-btn--sm ui-carousel-arrow">
                {arrowIcon('m9 18 6-6-6-6')}
              </CarouselNext>
            </span>
          ) : null}
        </div>
      ) : null}
    </BaseCarousel>
  );
}

/** A message across the top of the page: a notice, a trial ending */
export function Banner({ primary, className, ...props }: Div & {
  /** In the brand colour, for a message that matters more than a notice. */
  primary?: boolean;
}) {
  return <div role="status" className={cn('ui-banner', primary && 'ui-banner--primary', className)} {...props} />;
}

export type ScrollAreaProps = Omit<ComponentProps<typeof BaseScrollArea>, 'className' | 'children' | 'style'> & {
  /** Where it starts to scroll. */
  maxHeight?: string;
  /** What the box holds, for screen readers: "Recent orders". */
  'aria-label'?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

/**
 * A box that scrolls inside the page, with scrollbars drawn to match and a soft fade where there is more. The browser does
 * the scrolling, so the wheel, touch, keys and find-in-page work as usual. `stickToEnd` follows new content, like a chat.
 */
export function ScrollArea({ maxHeight, className, style, children, 'aria-label': label, tabIndex: _tabIndex, ...props }: ScrollAreaProps & { tabIndex?: number }) {
  return (
    <BaseScrollArea className={cn('ui-scroll', className)} style={maxHeight ? ({ ...style, ['--max-height' as string]: maxHeight } as CSSProperties) : style} {...props}>
      <ScrollAreaViewport className="ui-scroll-viewport" role={label ? 'region' : undefined} aria-label={label}>
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar className="ui-scrollbar">
        <ScrollAreaThumb className="ui-scrollbar-thumb" />
      </ScrollAreaScrollbar>
      <ScrollAreaScrollbar orientation="horizontal" className="ui-scrollbar">
        <ScrollAreaThumb className="ui-scrollbar-thumb" />
      </ScrollAreaScrollbar>
    </BaseScrollArea>
  );
}

/** Keeps a shape for an image, a video or a map: `ratio="4 / 3"` */
export function AspectRatio({ ratio = '16 / 9', className, style, ...props }: Div & {
  /** Its shape, as width / height: `"16 / 9"` (default), `"4 / 3"`, `"1"`. */
  ratio?: string;
}) {
  return <div className={cn('ui-ratio', className)} style={{ ...style, ['--ratio' as string]: ratio } as CSSProperties} {...props} />;
}

/** A line with a word in the middle: "or" */
export function Divider({ className, ...props }: Div) {
  return <div role="separator" className={cn('ui-divider', className)} {...props} />;
}

/** Up or down next to a number: "+12%" */
export function Trend({ direction, className, ...props }: ComponentProps<'span'> & {
  /** `up` in the success colour, `down` in the danger colour; left out, it stays grey. */
  direction?: 'up' | 'down';
}) {
  return <span className={cn('ui-trend', direction && `ui-trend--${direction}`, className)} {...props} />;
}

export type SortHeaderProps = Omit<ComponentProps<'th'>, 'onClick'> & {
  /** How the table is sorted by this column now. */
  direction?: 'ascending' | 'descending';
  /** Runs when the heading is pressed; change the sort and pass the new `direction`. */
  onSort?: () => void;
};

/** A column heading that sorts the table when pressed */
export function SortHeader({ direction, onSort, children, ...props }: SortHeaderProps) {
  return (
    <th aria-sort={direction ?? 'none'} {...props}>
      <BaseButton type="button" className="ui-sort" onClick={() => onSort?.()}>
        {children}
      </BaseButton>
    </th>
  );
}

/** The main sections at the bottom of a phone screen; use it with, or instead of, the sidebar. `floating`: a small bar that floats over the screen, the dock; put each item's name in <TabBarLabel>, shown only on the chosen one. */
export function TabBar({ floating, className, ...props }: ComponentProps<'nav'> & {
  /** A small bar that floats over the screen (a dock); only the chosen item shows its TabBarLabel. */
  floating?: boolean;
}) {
  return <nav className={cn('ui-tabbar', floating && 'ui-tabbar--floating', className)} {...props} />;
}

/** The name of a tab bar item. In a floating bar it shows only on the chosen item. */
export function TabBarLabel({ className, children, ...props }: ComponentProps<'span'>) {
  return (
    <span className={cn('ui-tabbar-label', className)} {...props}>
      <span>{children}</span>
    </span>
  );
}

/** Rules or steps that tick themselves: a password's rules, a setup's steps */
export function Checklist({ items, className, ...props }: Omit<ComponentProps<'ul'>, 'children'> & {
  /** The rules or steps, in order: each a `label` and `done` once it is met. */
  items: Array<{ label: ReactNode; done?: boolean }>;
}) {
  const m = useMessages();
  return (
    <ul className={cn('ui-checklist', className)} {...props}>
      {items.map((item, n) => (
        <li key={n} data-done={item.done ? '' : undefined}>
          <span className="ui-checklist-mark" aria-hidden="true" />
          {item.label}
          <span className="ui-sr-only">{item.done ? m.done : m.notYet}</span>
        </li>
      ))}
    </ul>
  );
}

/** A picture to pick: photos to keep, a cover to use. Put the picture and a <Checkbox> inside; `picked` rings it in ink. */
export function PickTile({ picked, className, ...props }: ComponentProps<'div'> & {
  /** Picked: ringed in ink. Keep it in step with the Checkbox inside. */
  picked?: boolean;
}) {
  return <div className={cn('ui-pick', className)} data-picked={picked ? '' : undefined} {...props} />;
}

/** One section in a TabBar: a link with an icon and its TabBarLabel */
export function TabBarItem({ active, className, ...props }: ComponentProps<'a'> & {
  /** Marks it as the section the person is in (`aria-current="page"`). */
  active?: boolean;
}) {
  return <a aria-current={active ? 'page' : undefined} className={cn('ui-tabbar-item', className)} {...props} />;
}

/** Long text that came as plain HTML (a help page, an article): headings, lists, quotes, code and links get the system's look. Give the opening paragraph `className="ui-prose-lead"` to make it larger and quieter. */
export function Prose({ className, ...props }: Div) {
  return <div className={cn('ui-prose', className)} {...props} />;
}

/** Rows with a line between them: settings, people, files */
export function List({ className, ...props }: ComponentProps<'ul'>) {
  return <ul className={cn('ui-list', className)} {...props} />;
}

/** One row of a List. `data-done` on a row that is dealt with makes it quieter. */
export function ListItem({ className, ...props }: ComponentProps<'li'>) {
  return <li className={cn('ui-list-item', className)} {...props} />;
}

/** A list of things that happened: put <Notification>s inside. Use it in a <Popover> under a bell, or on a page. */
export function Notifications({ className, ...props }: ComponentProps<'ul'>) {
  return <ul className={cn('ui-notifications', className)} {...props} />;
}

export type NotificationProps = Omit<ComponentProps<'li'>, 'title'> & {
  /** What happened: "New booking". */
  title: ReactNode;
  /** When it happened: "2 min ago", "Yesterday 18:00". */
  time?: ReactNode;
  /** Not read yet: shows a dot. */
  unread?: boolean;
  /** In front of the text: an <Avatar>, a <PatternAvatar> or an icon in a tile. */
  media?: ReactNode;
  /** Buttons under the text: "Accept", "View". */
  actions?: ReactNode;
};

/** One notification. `children` is the sentence under the title. */
export function Notification({ title, time, unread, media, actions, className, children, ...props }: NotificationProps) {
  const m = useMessages();
  return (
    <li className={cn('ui-notification', className)} data-unread={unread ? '' : undefined} {...props}>
      {media}
      <div className="ui-notification-body">
        <span className="ui-notification-title">
          {title}
          {unread ? <span className="ui-sr-only">{m.unread}</span> : null}
        </span>
        {children ? <span className="ui-notification-text">{children}</span> : null}
        {time ? <span className="ui-notification-time">{time}</span> : null}
        {actions ? <div className="ui-notification-actions">{actions}</div> : null}
      </div>
    </li>
  );
}

export type BurgerProps = Omit<ComponentProps<typeof BaseButton>, 'children' | 'className'> & {
  className?: string;
  /** Whether the menu it controls is open: the two lines cross into an X. */
  open: boolean;
};

/** The two-line button that opens the menu on a small screen */
export function Burger({ open, className, type = 'button', 'aria-label': label, ...props }: BurgerProps) {
  const m = useMessages();
  return <BaseButton type={type} aria-expanded={open} aria-label={label ?? (open ? m.closeMenu : m.openMenu)} className={cn('ui-burger', className)} {...props} />;
}
