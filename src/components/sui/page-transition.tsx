import * as React from 'react';
import type { ComponentType, ReactNode } from 'react';

// React's <ViewTransition> (React 19.3, which Next.js 16 ships). Looked up when the page runs, so the kit also builds
// on a React without it; there the page simply changes without the animation.
const ViewTransition = (React as unknown as { ViewTransition?: ComponentType<Record<string, unknown>> }).ViewTransition;

/**
 * Makes going to this page smooth: the page you leave fades out and this one fades and rises in, while the app's
 * sidebar, a site's header and the tab bar stay still. Wrap each page's content in it (in Next.js, in every `page.tsx`,
 * not the layout: a layout stays from page to page, so it never comes or goes). A site of plain pages needs nothing:
 * the kit's CSS does the same there. A page opened on its own (a first visit, a reload) fades in by itself, with or
 * without this.
 */
export function PageTransition({ children }: {
  /** The page's content. */
  children: ReactNode;
}) {
  if (!ViewTransition) return <>{children}</>;
  return (
    <ViewTransition enter="ui-page" exit="ui-page" default="none">
      {children}
    </ViewTransition>
  );
}
