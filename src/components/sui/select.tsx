'use client';
import type { ReactNode } from 'react';
import {
  Select as Root,
  SelectContent as Content,
  SelectGroup as Group,
  SelectGroupLabel as GroupLabel,
  SelectItem as Item,
  SelectItemIndicator as ItemIndicator,
  SelectItemText as ItemText,
  SelectTrigger as Trigger,
  SelectValue as Value,
} from '@ui-sdk/react/select';
import { cn } from './cn';

export type SelectItem = { value: string; label: ReactNode; disabled?: boolean };
/** Options under a heading. */
export type SelectGroup = { label: ReactNode; items: SelectItem[] };

const option = (item: SelectItem) => (
  <Item key={item.value} value={item.value} disabled={item.disabled} label={typeof item.label === 'string' ? item.label : undefined} className="ui-menu-item">
    <ItemText>{item.label}</ItemText>
    <ItemIndicator className="ui-menu-item-check">
      <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </ItemIndicator>
  </Item>
);

const options = (items: Array<SelectItem | SelectGroup>) =>
  items.map((entry, i) =>
    'items' in entry ? (
      <Group key={i}>
        <GroupLabel className="ui-menu-label">{entry.label}</GroupLabel>
        {entry.items.map(option)}
      </Group>
    ) : (
      option(entry)
    ),
  );

const arrow = (
  <span className="ui-select-icon">
    <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  </span>
);

export type SelectProps = {
  /** Options, or groups of options with a heading. */
  items: Array<SelectItem | SelectGroup>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Sent with the form under this name. */
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  size?: 'sm' | 'md' | 'lg';
  id?: string;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
};

/** A designed dropdown for choosing one option. For long lists on phones, <NativeSelect> is also fine. */
export function Select({ items, value, defaultValue, onValueChange, name, placeholder, disabled, required, size = 'md', id, className, ...aria }: SelectProps) {
  return (
    <Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        if (typeof next === 'string') onValueChange?.(next);
      }}
      name={name}
      disabled={disabled}
      required={required}
    >
      <Trigger id={id} className={cn('ui-input', size !== 'md' && `ui-input--${size}`, className)} {...aria}>
        <Value className="ui-select-value ui-truncate" placeholder={placeholder} />
        {arrow}
      </Trigger>
      <Content collisionPadding={5} sideOffset={6} alignItemWithTrigger={false} className="ui-popup ui-select-popup">
        {options(items)}
      </Content>
    </Root>
  );
}

export type MultiSelectProps = Omit<SelectProps, 'value' | 'defaultValue' | 'onValueChange'> & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** What the field says for a long choice: by default "3 chosen" from the fourth on. */
  summary?: (labels: string[]) => ReactNode;
};

/** A dropdown for choosing several options: each press ticks or unticks one, and the list stays open */
export function MultiSelect({ items, value, defaultValue, onValueChange, name, placeholder, disabled, required, size = 'md', id, className, summary, ...aria }: MultiSelectProps) {
  return (
    <Root
      multiple
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        if (Array.isArray(next)) onValueChange?.(next as string[]);
      }}
      name={name}
      disabled={disabled}
      required={required}
    >
      <Trigger id={id} className={cn('ui-input', size !== 'md' && `ui-input--${size}`, className)} {...aria}>
        <Value className="ui-select-value ui-truncate" placeholder={placeholder}>
          {(state) => (state.placeholder ? placeholder : summary ? summary(state.labels) : state.labels.length > 3 ? `${state.labels.length} chosen` : state.labels.join(', '))}
        </Value>
        {arrow}
      </Trigger>
      <Content collisionPadding={5} sideOffset={6} alignItemWithTrigger={false} className="ui-popup ui-select-popup">
        {options(items)}
      </Content>
    </Root>
  );
}
