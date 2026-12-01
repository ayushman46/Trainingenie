'use client';
import type { ComponentProps, ReactNode } from 'react';
import { Checkbox as BaseCheckbox } from '@ui-sdk/react/checkbox';
import { Input as BaseInput } from '@ui-sdk/react/input';
import { Radio as BaseRadio } from '@ui-sdk/react/radio';
import { cn } from './cn';

export type InputGroupProps = ComponentProps<'div'>;

/**
 * A field with something inside it: an icon, a unit, a small button.
 * Put an <InputGroupInput> in it, with icons, <InputGroupText> or small ghost buttons around.
 */
export function InputGroup({ className, ...props }: InputGroupProps) {
  return <div className={cn('ui-input-group', className)} {...props} />;
}

/** A unit or a prefix inside an <InputGroup>: "€", "kg", "https://" */
export function InputGroupText({ className, ...props }: ComponentProps<'span'>) {
  return <span className={cn('ui-input-group-text', className)} {...props} />;
}

/** The text field inside an <InputGroup>: the group draws the box, so this one has none */
export function InputGroupInput(props: Omit<ComponentProps<typeof BaseInput>, 'className'>) {
  return <BaseInput {...props} />;
}

export type SearchInputProps = Omit<ComponentProps<typeof BaseInput>, 'type' | 'className'> & { className?: string };

/** A search field with its icon. Give it an `aria-label` or a <Label>. */
export function SearchInput({ className, ...props }: SearchInputProps) {
  return (
    <div className={cn('ui-input-group', className)}>
      <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <BaseInput type="search" {...props} />
    </div>
  );
}

export type ChoiceProps = {
  /** `radio` (one of several: put the cards in a <RadioGroup>, which holds the name and the value) or `checkbox`. */
  type?: 'radio' | 'checkbox';
  /** The name of the option: "Express delivery". */
  title: ReactNode;
  /** A line under the title explaining the option. */
  description?: ReactNode;
  /** A radio card's value in its group; a checkbox card's value in the form. */
  value?: string;
  /** For a checkbox card. */
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

/** A radio or a checkbox as a whole card: a plan, a delivery method, an option worth a line of explanation */
export function Choice({ type = 'radio', title, description, value, checked, defaultChecked, onCheckedChange, name, required, disabled, className }: ChoiceProps) {
  return (
    <label className={cn('ui-choice', className)}>
      <span className="ui-choice-text">
        <span className="ui-choice-title">{title}</span>
        {description ? <span className="ui-choice-description">{description}</span> : null}
      </span>
      {type === 'radio' ? (
        <BaseRadio value={value ?? ''} disabled={disabled} className="ui-radio" />
      ) : (
        <BaseCheckbox
          className="ui-checkbox"
          name={name}
          value={value}
          checked={checked}
          defaultChecked={defaultChecked}
          required={required}
          disabled={disabled}
          onCheckedChange={(next) => onCheckedChange?.(next === true)}
        />
      )}
    </label>
  );
}

export type FieldsetProps = Omit<ComponentProps<'fieldset'>, 'title'> & {
  /** The name of the group, shown over its fields and read out with each of them. */
  legend?: ReactNode;
};

/** A named group of fields */
export function Fieldset({ legend, className, children, ...props }: FieldsetProps) {
  return (
    <fieldset className={cn('ui-fieldset', className)} {...props}>
      {legend ? <legend className="ui-legend">{legend}</legend> : null}
      {children}
    </fieldset>
  );
}

export type FormRowProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** What the setting is, on the left. */
  title: ReactNode;
  /** A quieter line under the title saying what it does. */
  description?: ReactNode;
};

/** A settings row: what it is on the left, the control on the right. Stack several; they get a line between. */
export function FormRow({ title, description, className, children, ...props }: FormRowProps) {
  return (
    <div className={cn('ui-form-row', className)} {...props}>
      <div className="ui-form-row-text">
        <span className="ui-label">{title}</span>
        {description ? <span className="ui-hint">{description}</span> : null}
      </div>
      {children}
    </div>
  );
}
