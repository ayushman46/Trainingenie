'use client';
/*
 * Everything that opens on top of the page closes with its own fade. If a close button's action changes what is on
 * the page at once (the dialog's question is answered, so the tool shows the answer in its place), the dialog can be
 * taken away in the middle of that fade and simply vanish. `afterClose` on a close button waits: the kit runs it
 * once the closing has finished. Used by Dialog, AlertDialog and Drawer and their Close buttons.
 */
import { createContext, useContext, useRef, type MouseEvent, type ReactNode, type RefObject } from 'react';

type Pending = RefObject<(() => void) | null>;

const AfterCloseContext = createContext<Pending | null>(null);

/** Gives a root a place to keep the action of the close button that was pressed, and runs it when the closing is over. */
export function useAfterCloseRoot(onOpenChangeComplete?: (open: boolean) => void) {
  const pending = useRef<(() => void) | null>(null);
  const complete = (open: boolean) => {
    onOpenChangeComplete?.(open);
    if (open || !pending.current) return;
    const run = pending.current;
    pending.current = null;
    run();
  };
  const provide = (children: ReactNode) => <AfterCloseContext.Provider value={pending}>{children}</AfterCloseContext.Provider>;
  return { complete, provide };
}

/** A close button's click: keeps `afterClose` for when the closing is over (or runs it now, outside a kit dialog). */
export function useAfterCloseClick<E extends MouseEvent<HTMLElement>>(afterClose?: () => void, onClick?: (event: E) => void) {
  const pending = useContext(AfterCloseContext);
  return (event: E) => {
    onClick?.(event);
    if (!afterClose) return;
    if (pending) pending.current = afterClose;
    else afterClose();
  };
}
