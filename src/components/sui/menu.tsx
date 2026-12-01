'use client';
import { useId, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react';
import {
  Menu as Root,
  MenuCheckboxItem as CheckboxItem,
  MenuContent as Content,
  MenuContextTrigger as ContextTrigger,
  MenuGroup as Group,
  MenuGroupLabel as GroupLabel,
  MenuItem as Item,
  MenuItemIndicator as ItemIndicator,
  MenuRadioGroup as RadioGroup,
  MenuRadioItem as RadioItem,
  MenuSeparator as Separator,
  MenuSub as Sub,
  MenuSubContent as SubContent,
  MenuSubTrigger as SubTrigger,
  MenuTrigger as Trigger,
} from '@ui-sdk/react/menu';
import { Menubar as BaseMenubar } from '@ui-sdk/react/menubar';
import { buttonClass, type ButtonStyle } from './button';
import { cn } from './cn';

type Cls<P> = Omit<P, 'className'> & { className?: string };

/** A list of actions on a thing that opens from a button: the "⋯" of a row. Holds a MenuTrigger and a MenuContent. */
export const Menu = Root;
/** The button that opens a Menu; give it a Button through `render` */
export const MenuTrigger = Trigger;
/** A group of related rows in a menu, named by a MenuLabel inside it */
export const MenuGroup = Group;

export type MenuContentProps = Cls<ComponentProps<typeof Content>> & {
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
};

/** The list of a Menu, opened next to its trigger; put MenuItems inside */
export function MenuContent({ side = 'bottom', align = 'start', className, ...props }: MenuContentProps) {
  return <Content collisionPadding={5} side={side} align={align} sideOffset={6} className={cn('ui-popup', className)} {...props} />;
}

/** One action in a menu. `shortcut` shows its key as a hint; your code handles the key itself. */
export function MenuItem({ danger, className, ...props }: Cls<ComponentProps<typeof Item>> & {
  /** In the danger colour, for an action that deletes or cannot be undone. */
  danger?: boolean;
}) {
  return <Item className={cn('ui-menu-item', danger && 'ui-menu-item--danger', className)} {...props} />;
}

/** A menu row that is a link */
export function MenuLinkItem({ className, children, ...props }: ComponentProps<'a'>) {
  return (
    <Item className={cn('ui-menu-item', className)} render={<a {...props} />}>
      {children}
    </Item>
  );
}

/** A heading inside a <MenuGroup> */
export function MenuLabel({ className, ...props }: Cls<ComponentProps<typeof GroupLabel>>) {
  return <GroupLabel className={cn('ui-menu-label', className)} {...props} />;
}

/** A line between groups of rows in a menu */
export function MenuSeparator({ className, ...props }: Cls<ComponentProps<typeof Separator>>) {
  return <Separator className={cn('ui-menu-separator', className)} {...props} />;
}

/** A menu on right-click (or a long press on a phone). Use the same <MenuItem>s inside. Always offer the same actions another way too. */
export const ContextMenu = Root;
/** What is right-clicked. It takes focus, so the keyboard reaches the menu too: the menu key or Shift+F10 opens it. */
export function ContextMenuTrigger({ tabIndex = 0, onKeyDown, ...props }: ComponentProps<typeof ContextTrigger>) {
  return (
    <ContextTrigger
      tabIndex={tabIndex}
      onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
        onKeyDown?.(event as never);
        // Not every keyboard has a menu key, and not every browser sends a right-click for Shift+F10: send it here.
        if (event.defaultPrevented || !((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu')) return;
        event.preventDefault();
        const r = event.currentTarget.getBoundingClientRect();
        event.currentTarget.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + Math.min(24, r.width / 2), clientY: r.top + r.height / 2 }));
      }}
      {...props}
    />
  );
}

/** The list of a ContextMenu, opened where the person right-clicked; put MenuItems inside */
export function ContextMenuContent({ className, ...props }: Cls<ComponentProps<typeof Content>>) {
  return <Content collisionPadding={5} alignOffset={2} sideOffset={-6} className={cn('ui-popup', className)} {...props} />;
}

const tick = (
  <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

type WithChildren<P> = Omit<Cls<P>, 'children'> & { children?: ReactNode };

/** A menu row that is on or off: "Show weekends" */
export function MenuCheckboxItem({ className, children, value, ...props }: Omit<WithChildren<ComponentProps<typeof CheckboxItem>>, 'value'> & { value?: string }) {
  const own = useId();
  return (
    <CheckboxItem className={cn('ui-menu-item', className)} value={value ?? own} {...props}>
      <span className="ui-menu-item-indicator">
        <ItemIndicator>{tick}</ItemIndicator>
      </span>
      {children}
    </CheckboxItem>
  );
}

/** One of several in a menu: "Sort by". Put <MenuRadioItem>s inside. */
export const MenuRadioGroup = RadioGroup;

/** One choice in a MenuRadioGroup, ticked when chosen */
export function MenuRadioItem({ className, children, ...props }: WithChildren<ComponentProps<typeof RadioItem>>) {
  return (
    <RadioItem className={cn('ui-menu-item', className)} {...props}>
      <span className="ui-menu-item-indicator">
        <ItemIndicator>{tick}</ItemIndicator>
      </span>
      {children}
    </RadioItem>
  );
}

/**
 * A menu inside a menu: a row that opens more rows beside it. Put a <MenuSubTrigger> and a <MenuSubContent> inside, and place it among the menu's items.
 * @example <MenuSub><MenuSubTrigger>Export</MenuSubTrigger><MenuSubContent>…items…</MenuSubContent></MenuSub>
 */
export const MenuSub = Sub;

/** The row of a menu that opens a MenuSub, with an arrow after its name */
export function MenuSubTrigger({ className, children, ...props }: Cls<ComponentProps<typeof SubTrigger>>) {
  return (
    <SubTrigger className={cn('ui-menu-item', className)} {...props}>
      {/* Straight in the row, like a MenuItem's: an icon and its word keep the row's gap. */}
      {children as ReactNode}
      <svg className="ui-icon ui-menu-sub-arrow" viewBox="0 0 24 24" aria-hidden="true">
        <path d="m9 18 6-6-6-6" />
      </svg>
    </SubTrigger>
  );
}

/** The list of a MenuSub, opened beside its row; put MenuItems inside */
export function MenuSubContent({ className, ...props }: Cls<ComponentProps<typeof SubContent>>) {
  return <SubContent collisionPadding={5} className={cn('ui-popup', className)} {...props} />;
}

/**
 * The menus of an application in one row: File, Edit, View. Put <Menu>s inside, each with a <MenubarTrigger> and a
 * <MenuContent>. Tab enters the bar once, the arrow keys move between the menus, and pointing at another one while a
 * menu is open switches to it.
 */
export function Menubar({ className, ...props }: Cls<ComponentProps<typeof BaseMenubar>>) {
  return <BaseMenubar className={cn('ui-menubar', className)} {...props} />;
}

/** The name of one menu in a <Menubar> */
export function MenubarTrigger({ variant = 'ghost', size = 'sm', icon, block, className, ...props }: Cls<ComponentProps<typeof Trigger>> & ButtonStyle) {
  return <Trigger className={buttonClass({ variant, size, icon, block }, className)} {...props} />;
}
