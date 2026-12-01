'use client';
import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { createToaster, Toast, ToastAction, ToastDescription, ToastRegion, ToastTitle } from '@ui-sdk/react/toast';
import { startSmoothSizes } from './smooth-size';

/** How long a toast stays, in ms (the timer waits while the pointer or focus is on the stack). */
const DURATION = 5000;
const toaster = createToaster({ duration: DURATION });

type ToastInput = {
  title: string;
  description?: string;
  /** A button on the message: "Undo", "View". */
  action?: { label: string; onClick: () => void };
};

const options = ({ action, ...t }: ToastInput) => (action ? { ...t, action: { label: action.label, onAction: () => action.onClick() } } : t);

/**
 * Show a short message from anywhere on the client:
 *   toast.success({ title: 'Saved' })
 *   toast.show({ title: 'Booking deleted', action: { label: 'Undo', onClick: restore } })
 * Put <Toaster /> once in the root layout.
 */
export const toast = {
  show: (t: ToastInput) => toaster(options(t)),
  success: (t: ToastInput) => toaster.success(options(t)),
  info: (t: ToastInput) => toaster.info(options(t)),
  warning: (t: ToastInput) => toaster.warning(options(t)),
  error: (t: ToastInput) => toaster.error({ ...options(t), priority: 'assertive' }),
};

/** The mark in front of a toast of a kind, in its round tile (so no circle of its own): a tick, an i, a triangle, a !. */
const MARKS: Record<string, ReactNode> = {
  success: <path d="M20 6 9 17l-5-5" />,
  info: <path d="M12 10v8M12 6h.01" />,
  warning: (
    <>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),
  error: <path d="M12 6v8M12 18h.01" />,
};

/** The mark of a toast's kind (`success`, `info`, `warning`, `error`, `loading`); nothing for a plain message */
export function ToastMark({ type }: {
  /** The toast's kind: `success`, `info`, `warning`, `error` or `loading`; anything else shows no mark. */
  type?: string;
}) {
  if (!type || (type !== 'loading' && !MARKS[type])) return null;
  return (
    <span className="ui-toast-mark" data-type={type} aria-hidden="true">
      {type === 'loading' ? <span className="ui-spinner" /> : <svg className="ui-icon" viewBox="0 0 24 24">{MARKS[type]}</svg>}
    </span>
  );
}

/**
 * The corner where toasts appear. Mount it once, in the layout. It also starts the page's smooth resizing (smooth-size.ts).
 *
 * A toast has no close button: it leaves by itself or is swiped away. A thin ring round its mark runs down with the
 * time it has left, so the person sees that it goes on its own; it waits whenever the toast's timer waits (the pointer
 * or focus on the stack, which UI SDK marks `data-expanded`, or the window in the background, marked here).
 */
export function Toaster() {
  useEffect(() => startSmoothSizes(), []);
  useEffect(() => {
    const away = () =>
      document.querySelectorAll('.ui-toast-viewport').forEach((r) => r.toggleAttribute('data-ui-paused', document.hidden || !document.hasFocus()));
    away();
    window.addEventListener('blur', away);
    window.addEventListener('focus', away);
    document.addEventListener('visibilitychange', away);
    return () => {
      window.removeEventListener('blur', away);
      window.removeEventListener('focus', away);
      document.removeEventListener('visibilitychange', away);
    };
  }, []);
  return (
    <ToastRegion toaster={toaster} className="ui-toast-viewport">
      {(t) => {
        const timed = Number.isFinite(t.duration) && t.duration > 0;
        return (
          <Toast className="ui-toast" data-timed={timed || undefined} style={timed ? ({ '--ui-toast-time': `${t.duration}ms` } as CSSProperties) : undefined}>
            <ToastMark type={t.type} />
            <ToastTitle className="ui-toast-title" />
            <ToastDescription className="ui-toast-description" />
            {t.action ? <ToastAction className="ui-btn ui-btn--sm ui-toast-action" /> : null}
          </Toast>
        );
      }}
    </ToastRegion>
  );
}
