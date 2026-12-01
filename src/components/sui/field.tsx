'use client';
import type { ComponentProps, ReactNode } from 'react';
import { Checkbox as BaseCheckbox, CheckboxGroup as BaseCheckboxGroup } from '@ui-sdk/react/checkbox';
import { Field as BaseField, FieldDescription, FieldLabel } from '@ui-sdk/react/field';
import { Input as BaseInput } from '@ui-sdk/react/input';
import { Label as BaseLabel } from '@ui-sdk/react/label';
import { Radio as BaseRadio, RadioGroup as BaseRadioGroup } from '@ui-sdk/react/radio';
import { Switch as BaseSwitch } from '@ui-sdk/react/switch';
import { Textarea as BaseTextarea } from '@ui-sdk/react/textarea';
import { cn } from './cn';

type Size = 'sm' | 'md' | 'lg';
const sized = (size: Size | undefined) => (size && size !== 'md' ? `ui-input--${size}` : undefined);

export type InputProps = Omit<ComponentProps<typeof BaseInput>, 'size' | 'className'> & { size?: Size; className?: string };

/** A one-line text field. Put it in a Field so it has a label. */
export function Input({ size, className, ...props }: InputProps) {
  return <BaseInput className={cn('ui-input', sized(size), className)} {...props} />;
}

/** A text field for several lines: a note, a message. Put it in a Field so it has a label. */
export function Textarea({ className, ...props }: Omit<ComponentProps<typeof BaseTextarea>, 'className'> & { className?: string }) {
  return <BaseTextarea className={cn('ui-input', className)} {...props} />;
}

export type NativeSelectProps = Omit<ComponentProps<'select'>, 'size'> & { size?: Size };

/** The browser's own select, drawn to match. Best on phones and in plain forms. */
export function NativeSelect({ size, className, ...props }: NativeSelectProps) {
  return <select className={cn('ui-input', sized(size), className)} {...props} />;
}

/** Names any control by its `htmlFor`, also a slider or a radio group; a press on it moves focus there */
export function Label({ className, ...props }: Omit<ComponentProps<typeof BaseLabel>, 'className'> & { className?: string }) {
  return <BaseLabel className={cn('ui-label', className)} {...props} />;
}

export type FieldProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The name shown over the control. */
  label?: ReactNode;
  /** The id of the control inside, so a click on the label focuses it. */
  htmlFor?: string;
  /** A line of help under the control, read out with it. Hidden while there is an `error`. */
  hint?: ReactNode;
  /** What is wrong with the value, shown under the control in place of the hint; marks the field invalid. */
  error?: ReactNode;
  children: ReactNode;
};

/** A label, a control, and a hint or an error under it. The label names the control inside by itself. */
export function Field({ label, htmlFor, hint, error, className, children, ...props }: FieldProps) {
  return (
    <BaseField className={cn('ui-field', className)} invalid={error ? true : undefined} {...props}>
      {label ? (
        htmlFor ? (
          <label className="ui-label" htmlFor={htmlFor}>{label}</label>
        ) : (
          <FieldLabel className="ui-label">{label}</FieldLabel>
        )
      ) : null}
      {children}
      {error ? <p className="ui-error" role="alert">{error}</p> : hint ? <FieldDescription className="ui-hint">{hint}</FieldDescription> : null}
    </BaseField>
  );
}

type CheckProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  /** Runs when it is switched, with the new state. */
  onCheckedChange?: (checked: boolean) => void;
  /** Sent with the form under this name while it is on. */
  name?: string;
  value?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  /** Text next to the control. Without it, give the control an `aria-label`. */
  children?: ReactNode;
};

const labelled = (control: ReactNode, children: ReactNode, className: string | undefined) =>
  children ? <label className={cn('ui-check', className)}>{control}<span>{children}</span></label> : control;

/** A box the person ticks: one yes-or-no choice, or one of several in a CheckboxGroup. Its text goes inside. */
export function Checkbox({ children, className, onCheckedChange, ...props }: CheckProps) {
  return labelled(
    <BaseCheckbox className={cn('ui-checkbox', children ? undefined : className)} onCheckedChange={(next) => onCheckedChange?.(next === true)} {...props} />,
    children,
    className,
  );
}

export type CheckboxGroupProps = {
  /** The values of the ticked checkboxes. Pass it to control the group. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  children: ReactNode;
};

/**
 * Several of several, kept as one list: put <Checkbox value="…">s inside, and the group holds the values that are
 * ticked. Like <RadioGroup> it adds no box of its own.
 */
export function CheckboxGroup({ onValueChange, className, ...props }: CheckboxGroupProps) {
  return <BaseCheckboxGroup className={cn('ui-radio-group', className)} onValueChange={(next) => onValueChange?.(next as string[])} {...props} />;
}

/** A setting that is on or off and takes effect at once. Its text goes inside. */
export function Switch({ children, className, onCheckedChange, ...props }: CheckProps) {
  return labelled(
    <BaseSwitch className={cn('ui-switch', children ? undefined : className)} onCheckedChange={(next) => onCheckedChange?.(next === true)} {...props} />,
    children,
    className,
  );
}

export type RadioGroupProps = {
  /** The chosen radio's value. Pass it to control the group. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Sent with the form under this name. */
  name?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  children: ReactNode;
};

/** One of several. Put <Radio value="…">s inside. It adds no box of its own: lay the radios out with a <Row> or a <Stack> around it. */
export function RadioGroup({ onValueChange, className, ...props }: RadioGroupProps) {
  return (
    <BaseRadioGroup
      className={cn('ui-radio-group', className)}
      onValueChange={(next) => {
        if (typeof next === 'string') onValueChange?.(next);
      }}
      {...props}
    />
  );
}

export type RadioProps = {
  value: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
  /** Text next to the control. Without it, give the control an `aria-label`. */
  children?: ReactNode;
};

/** One choice inside a <RadioGroup> */
export function Radio({ children, className, ...props }: RadioProps) {
  return labelled(<BaseRadio className={cn('ui-radio', children ? undefined : className)} {...props} />, children, className);
}
