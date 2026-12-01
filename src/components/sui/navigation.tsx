'use client';
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import {
  Pagination as BasePagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from '@ui-sdk/react/pagination';
import {
  Toolbar as BaseToolbar,
  ToolbarButton as BaseToolbarButton,
  ToolbarGroup as BaseToolbarGroup,
  ToolbarInput as BaseToolbarInput,
  ToolbarLink as BaseToolbarLink,
  ToolbarSeparator as BaseToolbarSeparator,
} from '@ui-sdk/react/toolbar';
import { buttonClass, type ButtonStyle } from './button';
import { cn } from './cn';
import { useMessages, useUILocale } from './messages';

export type BreadcrumbProps = Omit<ComponentProps<'nav'>, 'children'> & {
  /** From the top level down. The last one is the current page and needs no `href`. */
  items: Array<{ label: ReactNode; href?: string }>;
};

/** Where this page sits: the pages above it, as links, ending with the page itself */
export function Breadcrumb({ items, className, ...props }: BreadcrumbProps) {
  const m = useMessages();
  return (
    <nav aria-label={m.breadcrumb} className={className} {...props}>
      <ol className="ui-breadcrumb">
        {items.map((item, i) => (
          <li key={i} aria-current={i === items.length - 1 ? 'page' : undefined}>
            {item.href && i < items.length - 1 ? <a href={item.href}>{item.label}</a> : item.label}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export type PaginationProps = Omit<ComponentProps<typeof BasePagination>, 'className' | 'children' | 'getHref'> & {
  /** For links: the address of a page. Without it the pages are buttons. */
  href?: (page: number) => string;
  className?: string;
};

/* Below this width the row of pages would wrap: show only the current page between the first and the last. */
const PAGES_NARROW = 352;

/**
 * Pages of a list: previous, a few numbers, next. Pass `page` and `onPageChange` to control it, or `defaultPage`; `pageCount`,
 * or `total` with `pageSize`. With `href` the pages are real links, which also work before scripts load.
 */
export function Pagination({ href, className, 'aria-label': label, siblings, ...props }: PaginationProps) {
  const m = useMessages();
  const frame = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = frame.current;
    if (!el || siblings !== undefined || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < PAGES_NARROW));
    watch.observe(el);
    return () => watch.disconnect();
  }, [siblings]);
  // One page needs no pagination.
  if (props.pageCount !== undefined ? props.pageCount <= 1 : props.total !== undefined && props.total <= (props.pageSize ?? props.total)) return null;
  const arrow = (d: string) => (
    <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
  const step = 'ui-btn ui-btn--ghost ui-btn--sm ui-btn--icon';
  return (
    <div ref={frame} className="ui-pagination-frame">
    <BasePagination aria-label={label ?? m.pages} getHref={href} siblings={siblings ?? (narrow ? 0 : 1)} className={cn('ui-pagination', className)} {...props}>
      <PaginationList className="ui-pagination-list">
        {({ items }) => (
          <>
            <PaginationItem>
              <PaginationPrevious className={step} aria-label={m.previousPage}>
                {arrow('m15 18-6-6 6-6')}
              </PaginationPrevious>
            </PaginationItem>
            {items.map((item) => (
              <PaginationItem key={item}>
                {typeof item === 'number' ? <PaginationLink page={item} aria-label={m.page(item)} className="ui-btn ui-btn--ghost ui-btn--sm" /> : <PaginationEllipsis className="ui-subtle" />}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext className={step} aria-label={m.nextPage}>
                {arrow('m9 18 6-6-6-6')}
              </PaginationNext>
            </PaginationItem>
          </>
        )}
      </PaginationList>
    </BasePagination>
    </div>
  );
}

export type StepsProps = Omit<ComponentProps<'ol'>, 'children'> & {
  /** The names of the steps, in order. */
  steps: ReactNode[];
  /** The step the person is on, from 0. The ones before it show as done. */
  current: number;
};

/** Where the person is in a task with a few steps (a checkout, a setup) */
export function Steps({ steps, current, className, ...props }: StepsProps) {
  return (
    <ol className={cn('ui-steps', className)} {...props}>
      {steps.map((label, i) => (
        <li key={i} className="ui-step" aria-current={i === current ? 'step' : undefined} data-done={i < current ? '' : undefined}>
          <span className="ui-truncate">{label}</span>
        </li>
      ))}
    </ol>
  );
}

/** A count on a tab, a nav item or a bell */
export function Count({ muted, className, ...props }: ComponentProps<'span'> & {
  /** A quiet grey rather than the brand colour, for a count that needs no attention. */
  muted?: boolean;
}) {
  return <span className={cn('ui-count', muted && 'ui-count--muted', className)} {...props} />;
}

type Cls<P> = Omit<P, 'className'> & { className?: string };

/**
 * A row of controls above a list, an editor or a canvas. Tab enters it once and the arrow keys move between its
 * <ToolbarButton>s, <Toggle>s, <ToolbarLink>s and <ToolbarInput>s. Name it: `aria-label="Formatting"`.
 */
export function Toolbar({ className, ...props }: Cls<ComponentProps<typeof BaseToolbar>>) {
  return <BaseToolbar className={cn('ui-toolbar', className)} {...props} />;
}

/** A button in a <Toolbar>. To put a menu or a select in the toolbar, render its trigger through this: `<MenuTrigger render={<ToolbarButton />}>`. */
export function ToolbarButton({ variant = 'ghost', size = 'sm', icon, block, className, ...props }: Cls<ComponentProps<typeof BaseToolbarButton>> & ButtonStyle) {
  return <BaseToolbarButton className={buttonClass({ variant, size, icon, block }, className)} {...props} />;
}

/** A link in a <Toolbar>, drawn as a small ghost button; the arrow keys reach it like the toolbar's buttons */
export function ToolbarLink({ variant = 'ghost', size = 'sm', icon, block, className, ...props }: Cls<ComponentProps<typeof BaseToolbarLink>> & ButtonStyle) {
  return <BaseToolbarLink className={buttonClass({ variant, size, icon, block }, className)} {...props} />;
}

/** A text field in a <Toolbar>: the arrow keys move its caret, and leave the field at its ends */
export function ToolbarInput({ className, ...props }: Cls<ComponentProps<typeof BaseToolbarInput>>) {
  return <BaseToolbarInput className={cn('ui-input ui-input--sm', className)} {...props} />;
}

/** Items of a <Toolbar> that belong together. Name it with `aria-label`. */
export function ToolbarGroup({ className, ...props }: Cls<ComponentProps<typeof BaseToolbarGroup>>) {
  return <BaseToolbarGroup className={cn('ui-toolbar-group', className)} {...props} />;
}

/** A thin upright line between groups of items in a <Toolbar> */
export function ToolbarSeparator({ className, ...props }: Cls<ComponentProps<typeof BaseToolbarSeparator>>) {
  return <BaseToolbarSeparator className={cn('ui-separator ui-separator--vertical', className)} {...props} />;
}
