'use client';
import { cloneElement, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type MouseEvent, type ReactElement, type ReactNode } from 'react';
import {
  NavigationMenu as Root,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from '@ui-sdk/react/navigation-menu';
import { cn } from './cn';
import { Burger } from './extras';
import { Pattern } from './pattern';
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from './drawer';
import { useMessages, useUILocale } from './messages';

export type NavigationLink = {
  label: ReactNode;
  href: string;
  /** A line under the label, saying what is there. */
  description?: ReactNode;
  /** In front of the label: an <Icon>. */
  icon?: ReactNode;
};

export type NavigationEntry = {
  label: ReactNode;
  /** A plain link in the row. */
  href?: string;
  /** Marks the page the person is on. */
  current?: boolean;
  /** Instead of `href`: links shown in a panel that opens under the label. */
  links?: NavigationLink[];
};

export type NavigationMenuProps = Omit<ComponentProps<typeof Root>, 'className' | 'children'> & {
  /** The links in the row: each `{ label, href }`, or `{ label, links }` for a panel of links that opens under it. */
  items: NavigationEntry[];
  /** The app's own link component, for client-side routing: `link={<Link href="" />}` (Next.js). Each link is rendered through it. */
  link?: ReactElement<Record<string, unknown>>;
  className?: string;
  /** What the navigation is: "Main". */
  'aria-label': string;
};

/**
 * A site's main links in a row, with panels of links that open under a label on hover, press or the arrow keys.
 * For a tool's own sections use <Sidebar> and <Nav>; for a list of actions, <Menu>.
 */
export function NavigationMenu({ items, link, className, ...props }: NavigationMenuProps) {
  return (
    <Root className={cn('ui-navmenu', className)} {...props}>
      <NavigationMenuList className="ui-navmenu-list">
        {items.map((item, i) => (
          <NavigationMenuItem key={i} value={String(i)}>
            {item.links ? (
              <>
                <NavigationMenuTrigger className="ui-nav-item ui-navmenu-trigger">
                  {item.label}
                  <svg className="ui-icon ui-navmenu-arrow" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </NavigationMenuTrigger>
                <NavigationMenuContent className="ui-navmenu-content">
                  <ul className="ui-navmenu-links">
                    {item.links.map((entry) => (
                      <li key={entry.href}>
                        <NavigationMenuLink href={entry.href} render={link} className="ui-navmenu-link">
                          {entry.icon}
                          <span className="ui-navmenu-link-text">
                            <span>{entry.label}</span>
                            {entry.description ? <span className="ui-small ui-muted">{entry.description}</span> : null}
                          </span>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </>
            ) : (
              <NavigationMenuLink href={item.href} render={link} current={item.current} className="ui-nav-item ui-navmenu-trigger">
                {item.label}
              </NavigationMenuLink>
            )}
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
      <NavigationMenuViewport collisionPadding={5} sideOffset={8} className="ui-popup ui-navmenu-viewport" />
    </Root>
  );
}

export type LogoProps = Omit<ComponentProps<'a'>, 'children'> & {
  /** The site's name. Without `src` it is written out, after a mark. */
  name: string;
  /** What the mark shows: a Lucide icon (a tree for a forest hotel). Left out, the name's first letter. */
  mark?: ReactNode;
  /** A real logo image; it replaces the mark and the name, which becomes its alt text. */
  src?: string;
  /** Where it leads, usually the top of the site. Left out, it is not a link. */
  href?: string;
  /** The app's own link component, as for <NavigationMenu>. */
  link?: ReactElement<Record<string, unknown>>;
};

/**
 * The site's logo. When there is no logo image it draws one: a small mark in the brand colour (the name's first letter,
 * or an icon) and the name, so a site never starts with a bare underlined word.
 */
export function Logo({ name, mark, src, href, link, className, ...props }: LogoProps) {
  const body = src ? (
    <img src={src} alt={name} />
  ) : (
    <>
      <span className="ui-logo-mark" aria-hidden="true">{mark ?? name.trim().charAt(0).toUpperCase()}</span>
      <span className="ui-logo-name">{name}</span>
    </>
  );
  const classes = cn('ui-logo', className);
  if (!href) return <span className={classes}>{body}</span>;
  if (link) return cloneElement(link, { ...props, href, className: classes, children: body });
  return (
    <a href={href} className={classes} {...props}>
      {body}
    </a>
  );
}

export type SiteHeaderProps = Omit<ComponentProps<'header'>, 'children'> & {
  /**
   * The site's name or logo at the start. A plain name is drawn as a <Logo> linking to `brandHref`; pass a <Logo> of
   * your own for an icon mark or an image.
   */
  brand: ReactNode;
  /** Where a plain-name brand leads: "/" by default. */
  brandHref?: string;
  /** The site's main links, as for <NavigationMenu>: plain links, or groups of links. */
  items: NavigationEntry[];
  /** At the end: a button or two ("Sign in", "Book a stay"). On a small screen they move into the menu. */
  actions?: ReactNode;
  /** The app's own link component, as for <NavigationMenu>. */
  link?: ReactElement<Record<string, unknown>>;
  /** What the navigation is: "Main". */
  'aria-label'?: string;
  /** The menu's title on a small screen: the site's name (a plain-name `brand` by default). It also paints the picture at the foot of the menu. */
  menuTitle?: string;
  /** Stays at the top while the page scrolls, as a floating bar. On by default; `sticky={false}` leaves it in place. */
  sticky?: boolean;
};

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** The link of the section the reader is in: the last `#section` whose top has passed the upper third of the window. */
function useSectionInView(hrefs: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = hrefs.join(' ');
  useEffect(() => {
    const targets = hrefs
      .map((href) => [href, href.length > 1 ? document.getElementById(decodeURIComponent(href.slice(1))) : null] as const)
      .filter((t): t is readonly [string, HTMLElement] => !!t[1]);
    if (!targets.length) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = innerHeight / 3;
      let now: string | null = null;
      for (const [href, el] of targets) if (el.getBoundingClientRect().top <= line) now = href;
      // At the very bottom the last section counts, even when it is too short to reach the line.
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) now = targets[targets.length - 1][0];
      setActive(now);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => {
      removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

const arrow = (
  <svg className="ui-icon ui-site-menu-arrow" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

export type SiteMenuProps = {
  /** The menu's title: the site's name. It also paints the picture at the foot of the menu. */
  title: string;
  /** The links, as for <SiteHeader>: plain links are set large and numbered, groups of links are listed under their name. */
  items: NavigationEntry[];
  /** At the foot, under the picture: a button or two ("Sign in", "Book a stay"). */
  actions?: ReactNode;
  /** The app's own link component, as for <NavigationMenu>. */
  link?: ReactElement<Record<string, unknown>>;
  /** What the navigation is: "Main". */
  'aria-label'?: string;
  /** The link of the place the reader is in (`#rooms`): it is marked with a dot. A link with `current` is marked too. */
  current?: string | null;
  /** Classes of the two-line button that opens it. */
  className?: string;
};

/**
 * A site's menu on a small screen: a two-line button that opens a floating panel from the end of the screen, with the
 * links set large and numbered, rising in one after another, and a painted picture with the actions at its foot. A link
 * to a place on the page closes the menu first, then scrolls there. <SiteHeader> uses it; use it alone in a bar of your
 * own, at the bar's end, shown where the links do not fit
 */
export function SiteMenu({ title, items, actions, link, 'aria-label': named, current: active = null, className }: SiteMenuProps) {
  const m = useMessages();
  const label = named ?? m.mainMenu;
  const [open, setOpen] = useState(false);
  const goTo = useRef<string | null>(null);
  const plain = items.filter((item) => !item.links && item.href);

  const pick = (e: MouseEvent<HTMLElement>) => {
    const a = (e.target as HTMLElement).closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') ?? '';
    if (href.startsWith('#')) {
      e.preventDefault();
      goTo.current = href;
    }
    setOpen(false);
  };
  const closed = (isOpen: boolean) => {
    if (isOpen || !goTo.current) return;
    const href = goTo.current;
    goTo.current = null;
    const target = href.length > 1 ? document.getElementById(decodeURIComponent(href.slice(1))) : null;
    history.pushState(null, '', href);
    if (target) target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  let row = 0;
  const menuLink = (entry: { label: ReactNode; href: string; icon?: ReactNode; description?: ReactNode; current?: boolean }, key: string | number, large: boolean) => {
    const n = row++;
    const current = entry.href === active || entry.current;
    const body = (
      <>
        {large ? <span className="ui-site-menu-index">{String(n + 1).padStart(2, '0')}</span> : entry.icon}
        <span className="ui-site-menu-text">
          <span className="ui-site-menu-label">{entry.label}</span>
          {entry.description ? <span className="ui-small ui-muted">{entry.description}</span> : null}
        </span>
        {arrow}
      </>
    );
    const shared = { href: entry.href, className: cn('ui-site-menu-link', large && 'ui-site-menu-link--large'), 'aria-current': current ? ('location' as const) : undefined };
    return (
      <li key={key} className="ui-site-menu-row" style={{ '--i': n } as CSSProperties}>
        {link ? cloneElement(link, { ...shared, children: body }) : <a {...shared}>{body}</a>}
      </li>
    );
  };

  return (
    <Drawer side="right" open={open} onOpenChange={setOpen} onOpenChangeComplete={closed}>
      <DrawerTrigger render={<Burger open={open} className={className} />} />
      <DrawerContent className="ui-site-menu" onClick={pick}>
        <DrawerHeader className="ui-site-menu-head">
          <DrawerTitle className="ui-site-menu-title">{title}</DrawerTitle>
          <DrawerClose render={<Burger open aria-label={m.closeMenu} />} />
        </DrawerHeader>
        <DrawerBody className="ui-site-menu-body">
          <nav aria-label={label} className="ui-stack ui-gap-6">
            {plain.length ? <ul className="ui-site-menu-list">{plain.map((item, i) => menuLink({ label: item.label, href: item.href!, current: item.current }, i, true))}</ul> : null}
            {items
              .filter((item) => item.links)
              .map((item, i) => (
                <div key={i} className="ui-stack ui-gap-2">
                  <p className="ui-overline">{item.label}</p>
                  <ul className="ui-site-menu-list">{item.links!.map((entry) => menuLink(entry, entry.href, false))}</ul>
                </div>
              ))}
          </nav>
        </DrawerBody>
        <DrawerFooter className="ui-site-menu-foot" style={{ '--i': row } as CSSProperties}>
          <Pattern seed={title} className="ui-site-menu-art" />
          {actions ? <div className="ui-site-menu-actions">{actions}</div> : null}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

/**
 * The header of a site or a public page: the brand, the main links and an action or two in one line.
 *
 * - It floats: at the top of the page it sits on the page; once the page scrolls it becomes a solid bar that stays.
 * - Links to places on the page (`#rooms`) follow the reader: the one for the section in view is marked, and the mark
 *   slides from link to link.
 * - When its box is too narrow (a phone), the links and actions fold into a menu behind a burger (<SiteMenu>): a floating
 *   panel with the links set large and numbered, rising in one after another, and a painted picture with the actions at
 *   its foot. A link to a place on the page closes the menu first, then scrolls there.
 */
export function SiteHeader({ brand, brandHref = '/', items, actions, link, 'aria-label': named, menuTitle: menuTitleProp, sticky = true, className, ...props }: SiteHeaderProps) {
  const m = useMessages();
  const label = named ?? m.mainMenu;
  const menuTitle = menuTitleProp ?? (typeof brand === 'string' ? brand : 'Menu');
  const [scrolled, setScrolled] = useState(false);
  const linksRef = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<{ x: number; w: number } | null>(null);

  const plain = items.filter((item) => !item.links && item.href);
  const active = useSectionInView(plain.map((item) => item.href!).filter((href) => href.startsWith('#')));
  const shown = items.map((item) => (item.href && item.href === active ? { ...item, current: true } : item));

  useEffect(() => {
    if (!sticky) return;
    const check = () => setScrolled(scrollY > 4);
    check();
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, [sticky]);

  // The mark under the links moves to the one in view.
  useIsoLayoutEffect(() => {
    const box = linksRef.current;
    if (!box) return;
    const place = () => {
      const on = box.querySelector<HTMLElement>('[aria-current]');
      if (!on || !on.offsetWidth) return setMark(null);
      const b = box.getBoundingClientRect();
      const r = on.getBoundingClientRect();
      setMark({ x: r.left - b.left, w: r.width });
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(box);
    return () => watch.disconnect();
  }, [active]);

  return (
    <header className={cn('ui-site-header', sticky && 'ui-site-header--sticky', className)} data-scrolled={scrolled || undefined} {...props}>
      <div className="ui-site-header-bar">
        <div className="ui-site-header-brand">{typeof brand === 'string' ? <Logo name={brand} href={brandHref} link={link} /> : brand}</div>
        <div ref={linksRef} className="ui-site-header-links">
          <NavigationMenu items={shown} link={link} aria-label={label} />
          <span className="ui-site-header-mark" aria-hidden="true" data-shown={mark ? '' : undefined} style={mark ? ({ '--x': `${mark.x}px`, '--w': `${mark.w}px` } as CSSProperties) : undefined} />
        </div>
        {actions ? <div className="ui-site-header-actions">{actions}</div> : null}
        <SiteMenu title={menuTitle} items={items} actions={actions} link={link} aria-label={label} current={active} className="ui-site-header-burger" />
      </div>
    </header>
  );
}
