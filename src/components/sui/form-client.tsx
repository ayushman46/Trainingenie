'use client';
import { useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react';
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
} from '@ui-sdk/react/file-input';
import { PasswordInput as PasswordRoot, PasswordInputControl, PasswordInputToggle } from '@ui-sdk/react/password-input';
import {
  Combobox as ComboboxRoot,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from '@ui-sdk/react/combobox';
import {
  NumberInput as NumberField,
  NumberInputControl as NumberFieldControl,
  NumberInputDecrement as NumberFieldDecrement,
  NumberInputGroup as NumberFieldGroup,
  NumberInputIncrement as NumberFieldIncrement,
} from '@ui-sdk/react/number-input';
import { cn } from './cn';
import { useMessages, useUILocale, type Messages } from './messages';

const smallButton = 'ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm';

type PasswordRootProps = ComponentProps<typeof PasswordRoot>;

export type PasswordInputProps = Pick<
  PasswordRootProps,
  'value' | 'defaultValue' | 'onValueChange' | 'visible' | 'defaultVisible' | 'onVisibleChange' | 'autoComplete' | 'name' | 'form' | 'required' | 'disabled' | 'readOnly' | 'controller'
> &
  Omit<ComponentProps<typeof PasswordInputControl>, 'className' | 'children' | 'value' | 'defaultValue' | 'name' | 'form' | 'required' | 'disabled' | 'readOnly' | 'autoComplete'> & {
    /** Says "Caps Lock is on" under the field while it is. */
    capsLockHint?: ReactNode;
    className?: string;
  };

/**
 * A password field with a button to show what was typed. It keeps the caret in place, hides the password again when the
 * form is sent, and tells password managers which password it is: `autoComplete="new-password"` when one is being set.
 */
export function PasswordInput({
  value, defaultValue, onValueChange, visible, defaultVisible, onVisibleChange, autoComplete = 'current-password', name, form, required, disabled, readOnly, controller,
  capsLockHint, className, ...control
}: PasswordInputProps) {
  const m = useMessages();
  capsLockHint = capsLockHint ?? m.capsLock;
  return (
    <PasswordRoot
      value={value} defaultValue={defaultValue} onValueChange={onValueChange}
      visible={visible} defaultVisible={defaultVisible} onVisibleChange={onVisibleChange}
      autoComplete={autoComplete} name={name} form={form} required={required} disabled={disabled} readOnly={readOnly} controller={controller}
      className="ui-password"
    >
      {(state) => (
        <>
          <div className={cn('ui-input-group', className)}>
            <PasswordInputControl {...control} />
            <PasswordInputToggle className={smallButton} aria-label={state.visible ? 'Hide the password' : 'Show the password'}>
              <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                <circle cx="12" cy="12" r="3" />
                {state.visible ? <path d="m2 2 20 20" /> : null}
              </svg>
            </PasswordInputToggle>
          </div>
          {capsLockHint && state.capsLock ? <span className="ui-hint" role="status">{capsLockHint}</span> : null}
        </>
      )}
    </PasswordRoot>
  );
}

export type NumberInputProps = {
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  'aria-label'?: string;
};

/** A number with minus and plus buttons: a quantity, a count of seats */
export function NumberInput({ className, 'aria-label': label, id, onValueChange, ...props }: NumberInputProps) {
  const m = useMessages();
  // As wide as the longest number it shows or may hold, so a number is never cut, whatever box it sits in.
  const chars = Math.max(2, ...[props.value, props.defaultValue, props.max, props.min].filter((n) => n != null && Number.isFinite(n)).map((n) => String(n).length));
  return (
    <NumberField onValueChange={(next) => onValueChange?.(next)} {...props}>
      <NumberFieldGroup className={cn('ui-input-group ui-number', className)} style={{ '--chars': chars } as CSSProperties}>
        <NumberFieldDecrement className={smallButton} aria-label={m.less}>
          <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14" />
          </svg>
        </NumberFieldDecrement>
        <NumberFieldControl id={id} aria-label={label} />
        <NumberFieldIncrement className={smallButton} aria-label={m.more}>
          <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
        </NumberFieldIncrement>
      </NumberFieldGroup>
    </NumberField>
  );
}

export type ComboboxItem = { value: string; label: string };

export type ComboboxProps = {
  /** The options to choose from, each a `value` and the `label` shown and matched against what is typed. */
  items: ComboboxItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Sent with the form under this name. */
  name?: string;
  placeholder?: string;
  /** Shown when nothing matches what was typed. */
  empty?: ReactNode;
  /** A button that empties the field. */
  clearable?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
};

const crossIcon = (
  <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const comboboxList = (items: ComboboxItem[], empty: ReactNode) => (
  <>
    <ComboboxEmpty className="ui-menu-empty">{empty}</ComboboxEmpty>
    <ComboboxList>
      {items.map((item) => (
        <ComboboxItem key={item.value} value={item.value} className="ui-menu-item">
          <span>{item.label}</span>
          <ComboboxItemIndicator className="ui-menu-item-check">
            <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </ComboboxItemIndicator>
        </ComboboxItem>
      ))}
    </ComboboxList>
  </>
);

/** A dropdown you can type in to find an option. Use it instead of <Select> from about ten options up. */
export function Combobox({ items, value, defaultValue, onValueChange, name, placeholder, empty, clearable, disabled, id, className, 'aria-label': label }: ComboboxProps) {
  const m = useMessages();
  empty = empty ?? m.nothingFound;
  // The list hangs from the whole field (input and button), not from the input alone.
  const [group, setGroup] = useState<HTMLDivElement | null>(null);
  return (
    <ComboboxRoot
      value={value}
      defaultValue={defaultValue}
      name={name}
      disabled={disabled}
      onValueChange={(next) => onValueChange?.(typeof next === 'string' ? next : '')}
    >
      <div ref={setGroup} className={cn('ui-input-group', className)}>
        <ComboboxInput id={id} placeholder={placeholder} aria-label={label} />
        {clearable ? (
          <ComboboxClear className={smallButton} aria-label={m.clear}>
            {crossIcon}
          </ComboboxClear>
        ) : null}
        <ComboboxTrigger className={smallButton} aria-label={m.showOptions}>
          <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m7 15 5 5 5-5" />
            <path d="m7 9 5-5 5 5" />
          </svg>
        </ComboboxTrigger>
      </div>
      <ComboboxContent collisionPadding={5} anchor={group} sideOffset={6} className="ui-popup ui-select-popup">
        {comboboxList(items, empty)}
      </ComboboxContent>
    </ComboboxRoot>
  );
}

export type MultiComboboxProps = Omit<ComboboxProps, 'value' | 'defaultValue' | 'onValueChange' | 'clearable'> & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

/**
 * Several options chosen by typing: each becomes a chip in the field, with a cross to take it away. Backspace in the
 * empty field removes the last one. For people on a task, tags on a record, languages.
 */
export function MultiCombobox({ items, value, defaultValue, onValueChange, name, placeholder, empty, disabled, id, className, 'aria-label': label }: MultiComboboxProps) {
  const m = useMessages();
  empty = empty ?? m.nothingFound;
  const [group, setGroup] = useState<HTMLDivElement | null>(null);
  const labels = new Map(items.map((item) => [item.value, item.label]));
  return (
    <ComboboxRoot
      multiple
      value={value}
      defaultValue={defaultValue}
      name={name}
      disabled={disabled}
      itemToLabel={(item) => labels.get(String(item)) ?? String(item)}
      onValueChange={(next) => onValueChange?.(Array.isArray(next) ? (next as string[]) : [])}
    >
      <div ref={setGroup} className={cn('ui-input-group ui-chips-field', className)}>
        <ComboboxChips className="ui-chips">
          <ComboboxValue>
            {(state) =>
              (state.value as string[]).map((chosen, i) => (
                <ComboboxChip key={chosen} value={chosen} className="ui-chip ui-chip--sm">
                  {state.labels[i]}
                  <ComboboxChipRemove className="ui-chip-remove" aria-label={m.remove(state.labels[i])}>
                    {crossIcon}
                  </ComboboxChipRemove>
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxInput id={id} placeholder={placeholder} aria-label={label} />
        </ComboboxChips>
        <ComboboxTrigger className={smallButton} aria-label={m.showOptions}>
          <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m7 15 5 5 5-5" />
            <path d="m7 9 5-5 5 5" />
          </svg>
        </ComboboxTrigger>
      </div>
      <ComboboxContent collisionPadding={5} anchor={group} sideOffset={6} className="ui-popup ui-select-popup">
        {comboboxList(items, empty)}
      </ComboboxContent>
    </ComboboxRoot>
  );
}

export type FileDropProps = Omit<ComponentProps<typeof FileInput>, 'className' | 'children' | 'title'> & {
  /** The words in the box; "Drop a file here, or paste it" (in the app's language) by default. */
  title?: ReactNode;
  /** What is accepted, in words: "PNG or JPG, up to 5 MB". */
  hint?: ReactNode;
  /** The words on the button that opens the file chooser. */
  browse?: ReactNode;
  /** Called with the files it holds, each time they change. The same as `onValueChange`. */
  onFiles?: (files: File[]) => void;
  /** Why a file was turned away, in words, from its reasons ("file-too-large", "file-type", your own). */
  rejection?: (reasons: readonly string[], file: File) => ReactNode;
  className?: string;
};

/** Why a file was not added, in the app's words (UI SDK's reason codes → the kit's messages). */
const why = (m: Messages): Record<string, string> => ({
  'file-type': m.fileType,
  'file-too-large': m.fileTooLarge,
  'file-too-small': m.fileTooSmall,
  'too-many-files': m.tooManyFiles,
});

/**
 * A box to drop files on, paste them into, or choose them with a button. It checks them (`accept`, `maxSize`, `maxFiles`,
 * `validate`), lists what it holds with a button to take each away, and sends them with the form under `name`.
 * Uploading them is the tool's job: see the Build Kit's section on files.
 */
export function FileDrop({ title, hint, browse, onFiles, rejection, onValueChange, onReject, className, ...props }: FileDropProps) {
  const m = useMessages();
  title = title ?? m.dropFile;
  browse = browse ?? m.chooseFile;
  const [refused, setRefused] = useState<Array<{ file: File; reasons: readonly string[] }>>([]);
  return (
    <FileInput
      className={cn('ui-file', className)}
      onValueChange={(files, details) => {
        onValueChange?.(files, details);
        onFiles?.(files);
        setRefused([]);
      }}
      onReject={(rejected, details) => {
        onReject?.(rejected, details);
        setRefused(rejected.map((r) => ({ file: r.file, reasons: r.reasons })));
      }}
      {...props}
    >
      <FileInputDropzone className="ui-filedrop">
        <svg className="ui-icon ui-icon--lg" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" x2="12" y1="3" y2="15" />
        </svg>
        <span className="ui-filedrop-title">{title}</span>
        {hint ? <span className="ui-small">{hint}</span> : null}
        <FileInputTrigger className="ui-btn ui-btn--sm">{browse}</FileInputTrigger>
      </FileInputDropzone>
      <FileInputList aria-label={m.files} className="ui-file-list">
        <FileInputItem className="ui-file-item">
          {({ file }) => (
            <>
              <svg className="ui-icon ui-muted" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                <path d="M14 2v4a2 2 0 0 0 2 2h4" />
              </svg>
              <span className="ui-truncate ui-grow">{file.name}</span>
              <span className="ui-small ui-muted ui-mono">{formatFileSize(file.size)}</span>
              <FileInputItemRemove className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm">
                <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </FileInputItemRemove>
            </>
          )}
        </FileInputItem>
      </FileInputList>
      {refused.length ? (
        <ul className="ui-file-refused" role="alert">
          {refused.map(({ file, reasons }) => (
            <li key={file.name} className="ui-error">
              {rejection ? rejection(reasons, file) : m.fileNotAdded(file.name, reasons.map((r) => why(m)[r] ?? r).join(', '))}
            </li>
          ))}
        </ul>
      ) : null}
    </FileInput>
  );
}
