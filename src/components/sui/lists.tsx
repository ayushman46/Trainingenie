'use client';
import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  Autocomplete as AutoRoot,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemText,
  AutocompleteList,
  AutocompleteStatus,
} from '@ui-sdk/react/autocomplete';
import { Listbox as ListboxRoot, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxItemIcon, ListboxItemIndicator } from '@ui-sdk/react/listbox';
import { TokenInput as TokenRoot, TokenInputEditor, TokenInputToken, TokenInputTokenRemove } from '@ui-sdk/react/token-input';
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
  type TriggerDefinition,
} from '@ui-sdk/react/trigger-menu';
import { cn } from './cn';
import { useFieldLink } from './field-link';
import { useMessages, useUILocale } from './messages';

const check = (
  <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const cross = (
  <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

/* ── Listbox ───────────────────────────────────────────────────────── */

export type ListboxOption = { value: string; label: ReactNode; icon?: ReactNode; disabled?: boolean };
export type ListboxGroupData = { label: ReactNode; items: ListboxOption[] };

type ListboxBase = Omit<ComponentProps<typeof ListboxRoot<string>>, 'className' | 'children' | 'items' | 'multiple' | 'value' | 'defaultValue' | 'onValueChange'>;

export type ListboxProps = ListboxBase & {
  /** Options, or groups of options with a heading. */
  items: Array<ListboxOption | ListboxGroupData>;
  className?: string;
} & (
    | {
        /** Lets the person choose several options; the value is then a list of values. */
        multiple?: false;
        value?: string | null;
        defaultValue?: string | null;
        onValueChange?: (value: string | null) => void;
      }
    | { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
  );

// One or several: the SDK types the two apart, and this component passes either through.
const ListboxAny = ListboxRoot as unknown as (props: Record<string, unknown>) => ReactNode;

/**
 * Options that stay in view, to choose one or several (`multiple`): like a dropdown that is always open. Arrows move,
 * typing jumps to an option, Shift selects a range. `name` sends the value with the form. Name it with `aria-label`,
 * or put it in a <Field>.
 */
export function Listbox({ items, className, ...props }: ListboxProps) {
  const row = (item: ListboxOption) => (
    <ListboxItem key={item.value} value={item.value} disabled={item.disabled} className="ui-menu-item">
      {item.icon ? <ListboxItemIcon>{item.icon}</ListboxItemIcon> : null}
      <span className="ui-grow">{item.label}</span>
      <ListboxItemIndicator className="ui-menu-item-check">{check}</ListboxItemIndicator>
    </ListboxItem>
  );
  return (
    <ListboxAny className={cn('ui-listbox', className)} {...props}>
      {items.map((entry, i) =>
        'items' in entry ? (
          <ListboxGroup key={i}>
            <ListboxGroupLabel className="ui-menu-label">{entry.label}</ListboxGroupLabel>
            {entry.items.map(row)}
          </ListboxGroup>
        ) : (
          row(entry)
        ),
      )}
    </ListboxAny>
  );
}

/* ── Autocomplete ──────────────────────────────────────────────────── */

export type AutocompleteProps = Omit<ComponentProps<typeof AutoRoot>, 'className' | 'children' | 'items'> & {
  /** The suggestions. */
  items: string[];
  placeholder?: string;
  /** Shown when nothing matches what was typed. */
  empty?: ReactNode;
  /** A button that empties the field. */
  clearable?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
};

/**
 * A text field that suggests while the person types. Any text is a valid value; a suggestion only fills it in. When the
 * value must be one of the options, use <Combobox>. For suggestions from a server, load them with `useAsyncOptions`
 * (from "@ui-sdk/react/async-options") and pass its `items` and `status`, with `filter={false}`.
 */
export function Autocomplete({ items, placeholder, empty, clearable, id, className, 'aria-label': label, ...props }: AutocompleteProps) {
  const m = useMessages();
  empty = empty ?? m.nothingFound;
  const [group, setGroup] = useState<HTMLDivElement | null>(null);
  return (
    <AutoRoot {...props}>
      <div ref={setGroup} className={cn('ui-input-group', className)}>
        <AutocompleteInput id={id} placeholder={placeholder} aria-label={label} />
        {clearable ? (
          <AutocompleteClear className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" aria-label={m.clear}>
            {cross}
          </AutocompleteClear>
        ) : null}
      </div>
      <AutocompleteContent collisionPadding={5} anchor={group} sideOffset={6} className="ui-popup ui-select-popup">
        <AutocompleteStatus className="ui-menu-empty" />
        <AutocompleteEmpty className="ui-menu-empty">{empty}</AutocompleteEmpty>
        <AutocompleteList>
          {items.map((item) => (
            <AutocompleteItem key={item} value={item} className="ui-menu-item">
              <AutocompleteItemText className="ui-match" />
            </AutocompleteItem>
          ))}
        </AutocompleteList>
      </AutocompleteContent>
    </AutoRoot>
  );
}

/* ── Tokens and suggestions at the caret ───────────────────────────── */

export type { TriggerDefinition };

type Suggestion = { value: string; label: string };
const suggestion = (item: unknown): Suggestion => (typeof item === 'string' ? { value: item, label: item } : (item as Suggestion));

function Suggestions({ triggers, empty }: { triggers: TriggerDefinition[]; empty: ReactNode }) {
  return (
    <TriggerMenu triggers={triggers}>
      <TriggerMenuContent collisionPadding={5} sideOffset={6} className="ui-popup ui-select-popup">
        <TriggerMenuEmpty className="ui-menu-empty">{empty}</TriggerMenuEmpty>
        <TriggerMenuList>
          {(state) =>
            (state.items as unknown[]).map(suggestion).map((item) => (
              <TriggerMenuItem key={item.value} value={item.value} label={item.label} className="ui-menu-item">
                {item.label}
              </TriggerMenuItem>
            ))
          }
        </TriggerMenuList>
      </TriggerMenuContent>
    </TriggerMenu>
  );
}

export type TokenInputProps = Omit<ComponentProps<typeof TokenRoot>, 'className' | 'children' | 'renderToken'> & {
  /**
   * What opens suggestions, and what each lists: `{ char: "@", type: "mention", items: people }`. Items are strings,
   * `{ value, label }` objects, or a function that loads them.
   */
  triggers?: TriggerDefinition[];
  placeholder?: string;
  /** Shown when no suggestion matches. */
  empty?: ReactNode;
  className?: string;
  'aria-label'?: string;
};

/**
 * Text with tokens in it: people mentioned in a message, files attached to a prompt, tags. A token moves, deletes and
 * copies as one piece. The value is a list of strings and tokens (`{ type, value, label }`); `name` sends it with the
 * form as text. `onSubmit` runs on Enter (Shift+Enter starts a new line).
 */
export function TokenInput({ triggers, placeholder, empty, className, 'aria-label': label, ...props }: TokenInputProps) {
  const m = useMessages();
  empty = empty ?? m.nothingFound;
  return (
    <TokenRoot
      renderToken={(token) => (
        <TokenInputToken className="ui-token">
          {token.label}
          <TokenInputTokenRemove className="ui-token-remove">{cross}</TokenInputTokenRemove>
        </TokenInputToken>
      )}
      {...props}
    >
      <TokenInputEditor placeholder={placeholder} aria-label={label} className={cn('ui-input ui-token-editor', className)} />
      {triggers?.length ? <Suggestions triggers={triggers} empty={empty} /> : null}
    </TokenRoot>
  );
}

export type TriggerInputProps = Omit<ComponentProps<typeof TriggerMenuInput>, 'className' | 'children'> & {
  /**
   * What opens suggestions, and what each lists: `{ char: "@", type: "mention", items: people }`. Items are strings,
   * `{ value, label }` objects, or a function that loads them.
   */
  triggers: TriggerDefinition[];
  /** Shown when no suggestion matches. */
  empty?: ReactNode;
  className?: string;
};

/**
 * A plain text field that suggests at the caret when a trigger is typed: "@" for people, "/" for commands, "#" for
 * tags. The value stays plain text. When what is inserted should stay one piece, use <TokenInput>.
 */
export function TriggerInput({ triggers, empty, className, ...props }: TriggerInputProps) {
  const m = useMessages();
  empty = empty ?? m.nothingFound;
  const link = useFieldLink({ id: props.id, 'aria-label': props['aria-label'] });
  return (
    <TriggerMenu triggers={triggers}>
      <TriggerMenuInput className={cn('ui-input', className)} {...props} {...link} />
      <TriggerMenuContent collisionPadding={5} sideOffset={6} className="ui-popup ui-select-popup">
        <TriggerMenuEmpty className="ui-menu-empty">{empty}</TriggerMenuEmpty>
        <TriggerMenuList>
          {(state) =>
            (state.items as unknown[]).map(suggestion).map((item) => (
              <TriggerMenuItem key={item.value} value={item.value} label={item.label} className="ui-menu-item">
                {item.label}
              </TriggerMenuItem>
            ))
          }
        </TriggerMenuList>
      </TriggerMenuContent>
    </TriggerMenu>
  );
}
