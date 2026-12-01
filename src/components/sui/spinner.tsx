'use client';
import type { ComponentProps } from 'react';
import { cn } from './cn';
import { useMessages } from './messages';

/** Something is on its way. Says "Loading" (in the app's language) to screen readers; pass `label` to say more. */
export function Spinner({ label, className, ...props }: ComponentProps<'span'> & {
  /** What is loading, read to screen readers instead of "Loading". */
  label?: string;
}) {
  const m = useMessages();
  return <span role="status" aria-label={label ?? m.loading} className={cn('ui-spinner', className)} {...props} />;
}
