import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { cn } from './cn';

type Div = ComponentProps<'div'>;
type Gap = 1 | 2 | 3 | 4 | 6 | 8 | 12;

/** Things under each other, spaced by `gap` rather than by margins on the children */
export function Stack({ gap, className, ...props }: Div & {
  /** The space between them: `1`–`4` inside a group, `6` between groups, `8` between the parts of a screen, `12` between the sections of a public page. */
  gap?: Gap;
}) {
  return <div className={cn('ui-stack', gap && `ui-gap-${gap}`, className)} {...props} />;
}

/** Things next to each other, lined up on their middles; it wraps onto more lines where they do not fit */
export function Row({ gap, between, center, nowrap, stretch, className, ...props }: Div & {
  /** The space between the things: `1`–`4` inside a group, `6` between groups, `8` between the parts of a screen, `12` between the sections of a public page. */
  gap?: Gap;
  /** Spreads them to both ends of the line. */
  between?: boolean;
  /** Moves them all to the middle of the line, left to right (a row of buttons under a centred title). */
  center?: boolean;
  /** Keeps them on one line instead of wrapping. */
  nowrap?: boolean;
  /** Makes them as tall as the row: a sidebar beside its content. */
  stretch?: boolean;
}) {
  return (
    <div
      className={cn('ui-row', gap && `ui-gap-${gap}`, between && 'ui-row--between', center && 'ui-row--center', nowrap && 'ui-row--nowrap', stretch && 'ui-row--stretch', className)}
      {...props}
    />
  );
}

/**
 * As many equal columns of at least `min` as fit. Items in a row grow to the tallest (cards line up, their footers at
 * the foot); `top` keeps each at its own height, for a form beside a tall picture.
 */
export function Grid({ gap, min, top, className, style, ...props }: Div & {
  /** The space between the columns and rows; the page's gutter by default. */
  gap?: Gap;
  min?: string;
  /** Keeps each item at its own height instead of growing to the tallest in its row. */
  top?: boolean;
}) {
  const vars = min ? ({ ['--min' as string]: min } as CSSProperties) : undefined;
  return <div className={cn('ui-grid', gap && `ui-gap-${gap}`, top && 'ui-grid--top', className)} style={{ ...vars, ...style }} {...props} />;
}

export type SitePageProps = Omit<Div, 'children'> & {
  /** The site's header, usually a <SiteHeader>. */
  header: ReactNode;
  /** What goes in the footer: the logo, links, contact. A hairline sits above it. */
  footer?: ReactNode;
  /** The page's sections, each a direct child: they are spaced a section apart. */
  children: ReactNode;
};

/**
 * One page of a site: the header, the page and the footer in the page column, with the room around them settled once.
 * The header sits close above the page (a group's gap), the sections are a section apart, and the footer is a
 * section below the last one, with a little room above the header and below the footer.
 */
export function SitePage({ header, footer, className, children, ...props }: SitePageProps) {
  return (
    <div className={cn('ui-container ui-site-page', className)} {...props}>
      {header}
      <main className="ui-site-main">{children}</main>
      {footer ? <footer className="ui-site-footer">{footer}</footer> : null}
    </div>
  );
}

/**
 * A band the full width of the window, from inside a page's Container: a tinted section, a row of pictures. What is in
 * it lines up with the page again by itself (`contained`, on by default); `contained={false}` lets it run edge to edge.
 */
export function Bleed({ contained = true, className, children, ...props }: Div & {
  /** Lines what is inside up with the page column again (default); `false` lets it run edge to edge. */
  contained?: boolean;
}) {
  return (
    <div className={cn('ui-bleed', className)} {...props}>
      {contained ? <div className="ui-container">{children}</div> : children}
    </div>
  );
}

/** The centred page column, as wide as the theme's `width`, with room at the sides */
export function Container({ narrow, className, ...props }: Div & {
  /** A reading column (640px) instead of the theme's page width. */
  narrow?: boolean;
}) {
  return <div className={cn('ui-container', narrow && 'ui-container--narrow', className)} {...props} />;
}

/** Sidebar and main area. On a phone the sidebar becomes a strip at the top. */
export function AppShell({ className, ...props }: Div) {
  return <div className={cn('ui-app', className)} {...props} />;
}
/**
 * The side column and the main part of an `AppShell`. They are the page's `<aside>` and `<main>`; for a screen shown
 * inside a page that has its own (an example, a preview, a screen in a dialog) pass `as="div"`, so the page keeps one main.
 */
export function Sidebar({ className, as = 'aside', ...props }: ComponentProps<'aside'> & { as?: 'aside' | 'div' }) {
  // A <div> takes the same attributes here; the cast only spares TypeScript the two element types.
  const Tag = as as 'aside';
  return <Tag className={cn('ui-sidebar', className)} {...props} />;
}
/** The main part of an `AppShell`, beside its `Sidebar`, with the page's room round it */
export function Main({ className, as = 'main', ...props }: ComponentProps<'main'> & { as?: 'main' | 'div' }) {
  const Tag = as as 'main';
  return <Tag className={cn('ui-main', className)} {...props} />;
}
/** The top of a screen: its title on the left and its actions on the right */
export function PageHeader({ className, ...props }: ComponentProps<'header'>) {
  return <header className={cn('ui-page-header', className)} {...props} />;
}

/** Links to the sections of a tool. `variant="rail"`: icons only, in a narrow column; give each item an aria-label and a Tooltip. */
export function Nav({ variant, className, ...props }: ComponentProps<'nav'> & {
  /** `rail`: icons only, in a narrow column. Left out, the items show their names. */
  variant?: 'rail';
}) {
  return <nav className={cn('ui-nav', variant === 'rail' && 'ui-nav--rail', className)} {...props} />;
}

/** The classes of a navigation link, for a Next.js <Link>. Mark the current page with aria-current="page". */
export const navItemClass = 'ui-nav-item';

/** One link in a Nav */
export function NavItem({ active, className, ...props }: ComponentProps<'a'> & {
  /** Marks it as the page the person is on (`aria-current="page"`). */
  active?: boolean;
}) {
  return <a aria-current={active ? 'page' : undefined} className={cn('ui-nav-item', className)} {...props} />;
}

/**
 * A name and a line under it: a person and their role, a product and its price. Tight, so the two read as one.
 * `size="lg"` for the heading of a card: "Ines Duarte / Tutor".
 */
export function ItemText({ title, note, size, className, ...props }: Omit<ComponentProps<'span'>, 'title'> & {
  /** The name: a person, a product. */
  title: ReactNode;
  /** The quieter line under it: a role, a price. */
  note?: ReactNode;
  size?: 'lg';
}) {
  return (
    <span className={cn('ui-item-text', size === 'lg' && 'ui-item-text--lg', className)} {...props}>
      <span className="ui-item-title">{title}</span>
      {note ? <span className="ui-item-note">{note}</span> : null}
    </span>
  );
}

/**
 * A side part and a main part next to each other (a sidebar and its page, a rail and its list). They stack when the box
 * is too narrow for the main part to keep `at` of its width ("50%" by default). Follows its box, not the window.
 */
export function Split({ gap, at, side, className, style, ...props }: Div & {
  /** The space between the two parts; the page's gutter by default. */
  gap?: Gap;
  /** The share of the box the main part must keep before the two stack: `"50%"` by default, or a share like `"55%"`. */
  at?: string;
  /** The width the side part (the first child) starts from, as a CSS length: `"16rem"`. */
  side?: string;
}) {
  const vars: Record<string, string> = {};
  if (at) vars['--split-at'] = at;
  if (side) vars['--side'] = side;
  return <div className={cn('ui-split', gap && `ui-gap-${gap}`, className)} style={{ ...style, ...vars } as CSSProperties} {...props} />;
}
