import type { ComponentProps, ReactNode } from 'react';
import { Button as Base } from '@ui-sdk/react/button';
import { cn } from './cn';

export type ButtonVariant = 'default' | 'primary' | 'outline' | 'ghost' | 'danger' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonStyle = {
  /** `primary` for the one main action of a view; `default` (a soft fill) for the rest; `outline` and `ghost` are quieter still. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Square button holding one icon. Give it an `aria-label`. */
  icon?: boolean;
  /** Full width. */
  block?: boolean;
};

/** The classes of a button, for elements that are not <Button> (a Next.js <Link>, for example). */
export function buttonClass({ variant = 'default', size = 'md', icon, block }: ButtonStyle = {}, className?: string): string {
  return cn(
    'ui-btn',
    variant !== 'default' && `ui-btn--${variant}`,
    size !== 'md' && `ui-btn--${size}`,
    icon && 'ui-btn--icon',
    block && 'ui-btn--block',
    className,
  );
}

export type ButtonProps = Omit<ComponentProps<typeof Base>, 'className' | 'children'> & ButtonStyle & {
  className?: string;
  children?: ReactNode;
  /** Shows a spinner and cannot be pressed: while a save or a send is under way. */
  loading?: boolean;
};

/** A button for an action. `variant="primary"` for the one main action of a view; `loading` while it is under way. */
export function Button({ variant, size, icon, block, loading, className, type = 'button', disabled, children, ...props }: ButtonProps) {
  return (
    <Base type={type} className={buttonClass({ variant, size, icon, block }, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading ? <span className="ui-spinner" aria-hidden="true" /> : null}
      {children}
    </Base>
  );
}

export type ButtonLinkProps = ComponentProps<'a'> & ButtonStyle;

/** A link that looks like a button */
export function ButtonLink({ variant, size, icon, block, className, ...props }: ButtonLinkProps) {
  return <a className={buttonClass({ variant, size, icon, block }, className)} {...props} />;
}
