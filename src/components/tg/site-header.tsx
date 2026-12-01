"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { CONTACT_INFO, COURSES } from "@/data";
import { COMPANY_MENU, PRIMARY_CTA, UI_LABELS } from "@/data/site-copy";
import { enquiryHref, topicForPath } from "@/lib/enquiry";
import { AREAS } from "@/components/site/areas";
import { lockPageScroll, openSiteSearch, SearchButton } from "@/components/kit/command-menu";
import { ButtonLink } from "./button";
import { ChevronIcon, CloseIcon, MenuIcon, SearchIcon } from "./icons";
import { CLOSE_MENU_EVENT, HEADER_TUCK_FROM } from "./smooth-anchors";
import { Wordmark } from "./wordmark";

// The pages under each of the menu's two groups: the group holding the current page starts open.
const TRAINING_PATHS = ["/corporate-training-services", ...AREAS.map((area) => area.href), ...COURSES.map((course) => `/${course.slug}`)];
const COMPANY_PATHS = COMPANY_MENU.map((item) => item.href);
const tel = (phone: string) => `tel:${phone.replace(/\s+/g, "")}`;

// The page's scroll state, kept outside React and read through useSyncExternalStore:
// - "top": within 8px of the top (no hairline);
// - "scrolled": past 8px (the bottom hairline shows);
// - "away": scrolling down, more than 400px (HEADER_TUCK_FROM) from the top. Below lg the header
//   slides up out of view, and it comes back on any scroll up (by more than a few pixels) or near the top.
type ScrollState = "top" | "scrolled" | "away";
// Movements smaller than this are ignored, so a finger resting on the screen or a momentum bounce
// never flickers the header.
const JITTER = 6;
let scrollState: ScrollState = "top";
let lastY = 0;
const updateScroll = () => {
  const y = Math.max(0, window.scrollY);
  const delta = y - lastY;
  let away = scrollState === "away";
  if (y <= HEADER_TUCK_FROM) away = false;
  else if (delta > JITTER) away = true;
  else if (delta < -JITTER) away = false;
  if (y <= HEADER_TUCK_FROM || Math.abs(delta) > JITTER) lastY = y;
  scrollState = y <= 8 ? "top" : away ? "away" : "scrolled";
};
const subscribeScroll = (onChange: () => void) => {
  const onScroll = () => { updateScroll(); onChange(); };
  window.addEventListener("scroll", onScroll, { passive: true });
  // The page may already be scrolled (a reload, or Back to a scrolled page): start from there, with
  // the header in view, so it only slides away on a real scroll down.
  lastY = Math.max(0, window.scrollY);
  scrollState = lastY <= 8 ? "top" : "scrolled";
  onChange();
  return () => window.removeEventListener("scroll", onScroll);
};
const readScroll = () => scrollState;
const atTop = (): ScrollState => "top";

/** Keys pressed inside the search dialog belong to it, not to the header's menus. */
const inDialog = (event: KeyboardEvent) => event.target instanceof Element && event.target.closest("dialog[open]") !== null;

/** The small grey heading at the top of a menu column ("Training areas", "Focused programmes"). */
function MenuHeading({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return <p id={id} className={`type-label text-muted-foreground ${className}`}>{children}</p>;
}

/**
 * The sticky site header (64px): on the left one tile that holds the wordmark and a dark square Menu
 * button; on the right, from lg, the red enquiry button and the paper Search button, and below lg the
 * search glyph. There is no row of links: the Menu button opens the site menu at every width.
 *
 * The site menu is a sibling after <header>, so nothing on the header can collapse it: a full-screen
 * sheet from the right below lg, and from lg a 30rem drawer from the left (under the Menu button)
 * over a dimmed page. It closes on Escape, on its Close button, on a click on the dimmed page, on a
 * same-page link (SmoothAnchors) and on navigation: it remembers the path it was opened on, so a new
 * pathname closes it without an effect. Its links prefetch only while it is open.
 *
 * The red button (and the menu's pinned one) opens the enquiry form, with the page's programme or
 * training area as the topic (`topicForPath`), as the page's own buttons do. On /contact-us it is a
 * same-page "#enquiry" link, which SmoothAnchors scrolls to the form (keeping any ?topic= in the URL),
 * and the header button is left out on /thank-you, where the enquiry has just been sent.
 *
 * Below lg the header slides up out of view while the visitor scrolls down (more than 400px from the
 * top) and returns on any scroll up, so while the visitor reads downwards the phone action bar is the
 * only chrome on screen. It never hides while the menu is open, or while keyboard focus is inside it
 * (`:focus-visible`, so a button merely tapped on a touch screen does not pin it). Desktop keeps it pinned.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const sheetOpen = openedOn === pathname;
  // Forget a menu left open on another page, so going Back to that page does not reopen it.
  if (openedOn !== null && openedOn !== pathname) setOpenedOn(null);
  const scroll = useSyncExternalStore(subscribeScroll, readScroll, atTop);
  const scrolled = scroll !== "top";
  const tucked = scroll === "away" && !sheetOpen;

  const sheetRef = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const close = () => setOpenedOn(null);

  // Closed by SmoothAnchors when a same-page link is followed.
  useEffect(() => {
    const closeAll = () => setOpenedOn(null);
    window.addEventListener(CLOSE_MENU_EVENT, closeAll);
    return () => window.removeEventListener(CLOSE_MENU_EVENT, closeAll);
  }, []);

  // The open menu: locks page scroll (the shared lock, which search may also hold), moves focus to
  // its first link, keeps Tab inside it, closes on Escape, and returns focus to the Menu button.
  useEffect(() => {
    if (!sheetOpen) return;
    const sheet = sheetRef.current;
    const toggleButton = menuButton.current;
    const releaseScroll = lockPageScroll();
    sheet?.querySelector<HTMLElement>("nav a")?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (inDialog(event)) return;
      if (event.key === "Escape") { setOpenedOn(null); return; }
      if (event.key !== "Tab" || !sheet) return;
      const focusable = Array.from(sheet.querySelectorAll<HTMLElement>("a[href], button, summary")).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !sheet.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !sheet.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      releaseScroll();
      const active = document.activeElement;
      if (!active || active === document.body || sheet?.contains(active)) toggleButton?.focus({ preventScroll: true });
    };
  }, [sheetOpen]);

  const isCurrent = (href: string) => pathname === href;
  const trainingCurrent = TRAINING_PATHS.includes(pathname);
  const companyCurrent = COMPANY_PATHS.includes(pathname);
  const current = (href: string) => (isCurrent(href) ? ("page" as const) : undefined);
  // The enquiry pills. next/link would not scroll to a hash on the page it is already on (and would drop
  // a ?topic= already in the URL), so on /contact-us they are plain same-page links to the form.
  const onContact = pathname === PRIMARY_CTA.href.split(/[?#]/)[0];
  const ctaHref = onContact ? "#enquiry" : enquiryHref(topicForPath(pathname));
  const showCta = pathname !== "/thank-you";

  // The menu's links prefetch only while it is open: closed, it sits just off screen, close enough
  // for next/link's viewport check to fetch every route in it.
  const sheetPrefetch = sheetOpen ? null : false;
  const iconButton = "relative inline-flex size-11 items-center justify-center rounded-none text-foreground transition-colors duration-200 hover:bg-field before:absolute before:-inset-0.5";
  const sheetTitle = "font-display text-[1.5rem] font-medium leading-[1.25] tracking-[-0.025em] text-foreground";
  const sheetRow = (href: string) => `flex min-h-14 items-center justify-between gap-4 ${sheetTitle} ${isCurrent(href) ? "underline decoration-2 underline-offset-[6px]" : ""}`;
  // The sheet's second level: 18px ink (grey on hover), so it reads as live links under the 24px rows.
  const sheetLink = (href: string) => `flex min-h-11 items-center py-2 text-[1.125rem] leading-[1.3] text-foreground transition-colors duration-200 hover:text-muted-foreground ${isCurrent(href) ? "underline decoration-[1.5px] underline-offset-4" : ""}`;
  // Training and Company in the sheet: a 24px row like the links above it, with a chevron that turns when open.
  const sheetGroup = `flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 ${sheetTitle} [&::-webkit-details-marker]:hidden`;
  const sheetChevron = <ChevronIcon className="size-5 text-foreground transition-transform duration-200 group-open:rotate-180" />;
  // The sheet's email and phones: underlined, so they read as links, each a 44px row.
  const sheetContact = "inline-flex min-h-11 items-center underline decoration-border-strong decoration-1 underline-offset-4 transition-colors duration-200 hover:text-foreground hover:decoration-foreground";

  return <>
    {/* [&_*]:scroll-mt-[-96px] cancels the page's 96px scroll-padding for everything in the sticky header:
        without it, focusing a header control while scrolled down counts as "hidden under the header"
        and jumps the page by half a screen. has-[:focus-visible]:transition-[border-color] makes the
        un-tuck instant while keyboard focus is in the header. Below lg on a short (landscape) screen
        the header is not sticky, so it never covers a third of the view. */}
    <header className={`sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md backdrop-saturate-150 transition-[border-color,translate] duration-300 ease-out motion-reduce:transition-none has-[:focus-visible]:transition-[border-color] max-lg:[@media(max-height:30rem)]:static [&_*]:scroll-mt-[-96px] ${scrolled ? "border-border" : "border-transparent"} ${tucked ? "max-lg:[&:not(:has(:focus-visible))]:-translate-y-full" : ""}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:inset-x-0 focus:top-0 focus:z-10 focus:flex focus:h-16 focus:items-center focus:justify-center focus:bg-background focus-visible:outline-offset-[-6px]"><span className="rounded-none bg-foreground px-4 py-2 text-[14px] font-medium text-background">Skip to content</span></a>
      {/* The bar runs nearly edge to edge, so the tile and the buttons sit in the page's corners. */}
      <div className="flex min-h-16 items-center justify-between gap-4 px-3 sm:px-5 lg:px-6">
        {/* The tile: the wordmark, then the Menu button on its right end. */}
        <div className="flex h-12 items-center gap-5 bg-tint pl-3.5 pr-1.5 sm:gap-8 lg:gap-12">
          <Wordmark />
          <button type="button" ref={menuButton} aria-expanded={sheetOpen} aria-controls="site-menu" onClick={() => setOpenedOn(sheetOpen ? null : pathname)} className="relative inline-flex h-9 min-w-9 shrink-0 items-center justify-center gap-2 bg-night text-night-foreground transition-colors duration-200 before:absolute before:-inset-1 hover:bg-accent sm:px-3">
            <MenuIcon className="size-[18px]" /><span className="text-[0.875rem] font-medium max-sm:sr-only">Menu</span>
          </button>
        </div>

        <div className="hidden items-center gap-2.5 lg:flex">
          {showCta && <ButtonLink href={ctaHref} aria-current={onContact ? "page" : undefined}>{PRIMARY_CTA.label}</ButtonLink>}
          <SearchButton className="!h-12 !bg-surface !px-5 !text-foreground font-medium !text-[0.9375rem] hover:!bg-tint" />
        </div>
        <div className="-mr-1 flex items-center lg:hidden"><SearchButton compact /></div>
      </div>
    </header>

    {/* From lg: a light ink wash over the page while the menu is open; a click on it closes the menu. */}
    <div aria-hidden="true" onClick={close} className={`fixed inset-0 z-[55] hidden bg-foreground/25 transition-opacity duration-200 lg:block ${sheetOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} />

    {/* The site menu: a sibling of <header>, never inside it. It is opaque: below lg a full-screen
        sheet that slides in from the right edge, from lg a 30rem drawer from the left edge (320ms,
        eased out; 220ms back out, eased in). While closed it is off screen, invisible, inert and
        aria-hidden. Opening turns visibility on at once, so focus can move into it straight away;
        closing transitions it, so it stays visible while it slides out. Its scroll padding clears the
        pinned top row (64px) and button (about 77px), so a link Tab scrolls into view never lands
        under either; the pinned controls cancel it, as the header does. */}
    <div ref={sheetRef} id="site-menu" role="dialog" aria-modal="true" aria-label="Site menu" inert={!sheetOpen} aria-hidden={!sheetOpen} className={`fixed inset-0 z-[60] scroll-pt-18 scroll-pb-[calc(5.25rem+env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain bg-background [scrollbar-width:thin] [scrollbar-color:var(--border-strong)_transparent] motion-reduce:transition-none motion-reduce:[&_*]:transition-none lg:right-auto lg:w-[30rem] lg:border-r lg:border-border ${sheetOpen ? "visible translate-x-0 transition-[translate] duration-[320ms] ease-[cubic-bezier(0.32,0.72,0,1)]" : "pointer-events-none invisible translate-x-full transition-[translate,visibility] duration-[220ms] ease-in lg:-translate-x-full"}`}>
      <div className="flex min-h-full w-full flex-col px-5 sm:px-8">
        {/* The top row stays pinned while the sheet scrolls, so Close is always in reach. It bleeds over
            the container gutters so nothing shows through beside it. */}
        <div className="sticky top-0 z-10 -mx-5 flex h-16 items-center justify-between gap-6 bg-background px-5 sm:-mx-8 sm:px-8 [&_*]:scroll-mt-[-4.5rem]">
          <Wordmark onClick={close} />
          <button type="button" onClick={close} className={`${iconButton} -mr-2.5`}><span className="sr-only">Close menu</span><CloseIcon className="size-5" /></button>
        </div>
        {/* Search opens on the next frame, once the sheet has closed and handed focus back to the Menu
            toggle, so closing search returns focus there. */}
        <button type="button" onClick={() => { close(); window.requestAnimationFrame(() => openSiteSearch()); }} className="mt-2 mb-2 flex h-12 w-full items-center gap-3 rounded-none border border-transparent bg-field px-5 text-left text-[1rem] text-muted-foreground transition-colors duration-200 hover:bg-border hover:text-foreground">
          <SearchIcon className="size-[18px] text-foreground" />Search topics and pages
        </button>
        <nav aria-label="Mobile navigation" className="mb-6 [@media(max-height:600px)]:mb-3">
          <Link href="/what-we-do" prefetch={sheetPrefetch} aria-current={current("/what-we-do")} onClick={close} className={sheetRow("/what-we-do")}>What we do<ChevronIcon direction="right" className="size-5 text-foreground" /></Link>

          {/* Training and Company are disclosure rows: closed, except the one holding the current page, so
              the closed sheet shows its four rows, the contacts and the pill on one phone screen. Short
              screens (600px tall or less) tighten the gaps, so this holds down to about 553px. */}
          <details className="disclosure group mt-4 [@media(max-height:600px)]:mt-1" open={trainingCurrent || undefined}>
            <summary className={sheetGroup}><span id="sheet-training">Training</span>{sheetChevron}</summary>
            <div className="pb-4">
              <MenuHeading id="sheet-training-areas" className="mt-1">Training areas</MenuHeading>
              <ul aria-labelledby="sheet-training-areas" className="mt-1">
                {AREAS.map((area) => <li key={area.slug}><Link href={area.href} prefetch={sheetPrefetch} aria-current={current(area.href)} onClick={close} className={sheetLink(area.href)}>{area.title}</Link></li>)}
                <li><Link href="/corporate-training-services" prefetch={sheetPrefetch} aria-current={current("/corporate-training-services")} onClick={close} className={sheetLink("/corporate-training-services")}>All training topics</Link></li>
              </ul>
              <MenuHeading id="sheet-programmes" className="mt-5">Focused programmes</MenuHeading>
              <ul aria-labelledby="sheet-programmes" className="mt-1">
                {COURSES.map((course) => <li key={course.slug}><Link href={`/${course.slug}`} prefetch={sheetPrefetch} aria-current={current(`/${course.slug}`)} onClick={close} className={sheetLink(`/${course.slug}`)}>{course.title}</Link></li>)}
              </ul>
              {/* Certification and delivery formats, as in the desktop panel: not training areas, so a
                  list of their own, and never marked current (they are chapters of /what-we-do). */}
              <ul className="mt-3">
                <li><Link href="/what-we-do#cert" prefetch={sheetPrefetch} onClick={close} className={sheetLink("/what-we-do#cert")}>Certification preparation</Link></li>
                <li><Link href="/what-we-do#formats" prefetch={sheetPrefetch} onClick={close} className={sheetLink("/what-we-do#formats")}>Online, onsite or hybrid</Link></li>
              </ul>
            </div>
          </details>

          <Link href="/training-methodology" prefetch={sheetPrefetch} aria-current={current("/training-methodology")} onClick={close} className={`mt-4 [@media(max-height:600px)]:mt-1 ${sheetRow("/training-methodology")}`}>How we work<ChevronIcon direction="right" className="size-5 text-foreground" /></Link>

          <details className="disclosure group mt-4 [@media(max-height:600px)]:mt-1" open={companyCurrent || undefined}>
            <summary className={sheetGroup}><span id="sheet-company">Company</span>{sheetChevron}</summary>
            <ul aria-labelledby="sheet-company" className="pb-4">
              {COMPANY_MENU.map((item) => <li key={item.href}><Link href={item.href} prefetch={sheetPrefetch} aria-current={current(item.href)} onClick={close} className={sheetLink(item.href)}>{item.title}</Link></li>)}
            </ul>
          </details>
        </nav>

        {/* The email (as "Email us"; the footer shows the address) and the phones, under a hairline right
            after the menu (the nav's own bottom margin), the same gap whether a group is open or not. */}
        <div className="border-t border-border pt-5 pb-4 [@media(max-height:600px)]:pt-3 [@media(max-height:600px)]:pb-2">
          <MenuHeading>Contact</MenuHeading>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-5 type-ui text-copy">
            <a href={`mailto:${CONTACT_INFO.email}`} className={sheetContact}>{UI_LABELS.emailUs}</a>
            {/* Each middot trails its phone, so a wrapped line never starts with one. */}
            <span className="flex flex-wrap items-center tabular-nums">
              {CONTACT_INFO.phones.map((phone, index) => <span key={phone} className="flex items-center">
                <a href={tel(phone)} className={`${sheetContact} whitespace-nowrap`}>{phone}</a>
                {index < CONTACT_INFO.phones.length - 1 && <span aria-hidden="true" className="mx-2 text-border-strong">·</span>}
              </span>)}
            </span>
          </div>
        </div>

        {/* Only the black pill stays pinned to the bottom of the sheet (about 76px), so it is always in
            reach while the sheet is open, as the header pill is on desktop, without weighing the sheet
            down. It sits where the page's own phone action bar does, whether the list is open or not.
            On a short (landscape) screen it scrolls with the list instead, so the pinned rows never
            cover most of the view. */}
        <div className="sticky bottom-0 -mx-5 mt-auto [@media(max-height:30rem)]:static border-t border-border bg-background px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:-mx-8 sm:px-8 [&_*]:scroll-mb-[calc(-5.25rem-env(safe-area-inset-bottom))]">
          <ButtonLink href={ctaHref} onClick={close} className="w-full">{PRIMARY_CTA.label}</ButtonLink>
        </div>
      </div>
    </div>
  </>;
}
