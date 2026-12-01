'use client';
import type { ComponentProps, ReactNode } from 'react';
import {
  Drawer as Root,
  DrawerBackdrop as Backdrop,
  DrawerClose as Close,
  DrawerContent as Content,
  DrawerDescription as Description,
  DrawerHandle as Handle,
  DrawerTitle as Title,
  DrawerTrigger as Trigger,
} from '@ui-sdk/react/drawer';
import { cn } from './cn';
import { useAfterCloseClick, useAfterCloseRoot } from './after-close';
import { useMessages, useUILocale } from './messages';

type Cls<P> = Omit<P, 'className'> & { className?: string };

/**
 * A panel that comes from an edge of the screen and can be dragged: `side` is "bottom" (the default), "top", "left",
 * "right", or "start" and "end", which follow the reading direction. `snapPoints` are the places it can rest (0.5 for
 * half the screen, "20rem", "content"). `modal={false}` leaves the page usable beside it. Swipe it away, or press Escape.
 */
export function Drawer({ onOpenChangeComplete, ...props }: ComponentProps<typeof Root>) {
  const after = useAfterCloseRoot(onOpenChangeComplete);
  return after.provide(<Root {...props} onOpenChangeComplete={after.complete} />);
}

/** The button that opens a Drawer. It keeps its usual look while the drawer is open, like a dialog's button. */
export function DrawerTrigger(props: ComponentProps<typeof Trigger>) {
  return <Trigger data-ui-dialog="" {...props} />;
}

/** Closes the drawer. `afterClose` runs once it has slid away: use it for anything that changes the page. */
export function DrawerClose({ afterClose, onClick, ...props }: ComponentProps<typeof Close> & { afterClose?: () => void }) {
  return <Close {...props} onClick={useAfterCloseClick(afterClose, onClick)} />;
}

export type DrawerContentProps = Omit<Cls<ComponentProps<typeof Content>>, 'children'> & {
  children?: ReactNode;
  /**
   * The short bar at the drawer's edge. `grip` only shows that it can be dragged; `button` is for a drawer with
   * `snapPoints`: pressing it, or the arrow keys on it, moves the drawer between them.
   */
  handle?: 'grip' | 'button';
};

/** Put a <DrawerTitle> inside, so the panel has a name */
export function DrawerContent({ handle, className, children, ...props }: DrawerContentProps) {
  const m = useMessages();
  return (
    <>
      <Backdrop className="ui-drawer-backdrop" />
      <Content className={cn('ui-drawer', className)} {...props}>
        {handle === 'button' ? <Handle className="ui-drawer-handle" aria-label={m.resizePanel} /> : handle === 'grip' ? <div className="ui-drawer-handle" aria-hidden="true" /> : null}
        {children}
      </Content>
    </>
  );
}

/** The top of a Drawer, holding its title and description */
export function DrawerHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ui-dialog-header', className)} {...props} />;
}
/** The heading of a Drawer, read out as its name. Every drawer needs one. */
export function DrawerTitle({ className, ...props }: Cls<ComponentProps<typeof Title>>) {
  return <Title className={cn('ui-dialog-title', className)} {...props} />;
}
/** A line under a Drawer's title saying what it is for, read out as its description */
export function DrawerDescription({ className, ...props }: Cls<ComponentProps<typeof Description>>) {
  return <Description className={cn('ui-dialog-description', className)} {...props} />;
}
/** The part of a drawer that scrolls when its content is long */
export function DrawerBody({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ui-drawer-body', className)} {...props} />;
}
/** The bottom row of a Drawer, holding its buttons */
export function DrawerFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ui-dialog-footer', className)} {...props} />;
}
