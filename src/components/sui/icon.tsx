import type { ComponentProps, ComponentType } from 'react';
import { cn } from './cn';

export type IconProps = Omit<ComponentProps<'svg'>, 'ref'> & {
  /** An icon from lucide-react: `import { Search } from 'lucide-react'`, then `<Icon icon={Search} />`. */
  icon: ComponentType<ComponentProps<'svg'>>;
  /** `md` follows the text size; `lg` and `xl` are fixed sizes for empty states and tiles. */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Filled in: the "on" state of a star, a heart, a pin. */
  solid?: boolean;
  /** What the icon means, when it stands alone without text. Leave out when text sits next to it. */
  label?: string;
};

/**
 * A Lucide icon in the system's size, colour and line weight.
 * Inside a button, menu item or nav item a bare lucide-react icon is styled the same way.
 */
export function Icon({ icon: Glyph, size = 'md', solid, label, className, ...props }: IconProps) {
  return (
    <Glyph
      className={cn('ui-icon', size !== 'md' && `ui-icon--${size}`, solid && 'ui-icon--solid', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...props}
    />
  );
}
