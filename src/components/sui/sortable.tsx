'use client';
import type { ReactNode } from 'react';
import { createChange, createReorder, createRovingFocus, definePrimitive, type ChangeDetails, type ReorderDraft } from '@ui-sdk/core';
import { createParts } from '@ui-sdk/react/primitive';
import { cn } from './cn';
import { useSlide } from './slide';

type SortableOptions = {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[], details: ChangeDetails<'drag' | 'move-key' | 'imperative'>) => void;
};

/* The behaviour: one tab stop, arrows move between rows, Space picks a row up, arrows move it, Space drops it, Escape puts it back. */
const sortable = definePrimitive({
  name: 'sortable',
  options: { value: 'list', defaultValue: 'list', onValueChange: 'callback' },
  controlled: ['value'],
  state: (options: SortableOptions) => ({
    value: options.value ?? options.defaultValue ?? [],
    moving: null as ReorderDraft | null,
    focused: null as string | null,
  }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange(context);
    const roving = createRovingFocus(context, { slot: 'item', key: 'focused' });
    const reorder = createReorder(context, {
      slot: 'item',
      key: 'value',
      draft: 'moving',
      set: (value, details) => change('value', value, details),
    });
    return { roving, reorder, move: (key: string, index: number) => reorder.move(key, index) };
  },
  slots: (slot) => ({
    root: slot({
      role: 'listbox',
      keys: { none: 'the rows handle the arrow keys, each one a stop the arrows move between' },
      attrs: () => ({ 'aria-roledescription': 'sortable list' }),
      // What the list renders from: the order as it is while a row moves, else the saved one.
      state: (state, part) => ({ order: part.api.reorder.order(state) }),
    }),
    item: slot<{ value: string }>({
      props: { value: 'string' },
      role: 'option',
      focus: 'roving',
      press: { none: 'a row is picked up with Space or by dragging, not by a click' },
      attrs: (state, part) => ({
        tabindex: part.api.roving.tabIndex(state, part),
        'aria-selected': String(state.moving?.key === part.key),
        'aria-roledescription': 'sortable item',
        'data-grabbed': part.api.reorder.moving(state, part.key) ? '' : undefined,
        'data-dragging': part.api.reorder.dragging(state, part.key) ? '' : undefined,
      }),
      on: {
        keydown: (event, { el, api, key }) => {
          if (!api.reorder.keydown(event, key) && el) api.roving.keydown(event, el);
        },
        pointerdown: (event, { api, key }) => api.reorder.pointerdown(event, key),
      },
      bind: (el, part) => {
        const cleanups = [part.api.roving.bind(el, part), part.api.reorder.bind(el, part)];
        return () => cleanups.forEach((cleanup) => cleanup());
      },
    }),
  }),
  agent: { actions: ['move'] },
});

const parts = createParts(sortable, { root: 'div', item: 'div' });

export type SortableItem = { id: string; content: ReactNode };

export type SortableProps = {
  /** The rows. Each needs an `id` that stays the same when the order changes. */
  items: SortableItem[];
  /** The ids in their order. Pass it, with `onValueChange`, to keep the order in the tool's own state. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  className?: string;
  /** What the list holds: "Steps", "Services in the order customers see them". */
  'aria-label': string;
};

const grip = (
  <svg className="ui-icon ui-sortable-grip" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="9" cy="12" r="1" />
    <circle cx="9" cy="5" r="1" />
    <circle cx="9" cy="19" r="1" />
    <circle cx="15" cy="12" r="1" />
    <circle cx="15" cy="5" r="1" />
    <circle cx="15" cy="19" r="1" />
  </svg>
);

/**
 * A list the person puts in order by dragging rows, or with the keyboard: Space picks a row up, the arrows move it,
 * Space drops it, Escape puts it back. Save the new order in `onValueChange`.
 */
export function Sortable({ items, value, defaultValue, onValueChange, className, ...aria }: SortableProps) {
  const byId = new Map(items.map((item) => [item.id, item]));
  return (
    <parts.Root
      value={value}
      defaultValue={defaultValue ?? (value === undefined ? items.map((item) => item.id) : undefined)}
      onValueChange={(next) => onValueChange?.(next)}
      className={cn('ui-sortable', className)}
      {...aria}
    >
      {(state) => <Rows order={state.order} byId={byId} />}
    </parts.Root>
  );
}

/** The rows; when the order changes, the rows that moved slide to their new places (useSlide). */
function Rows({ order, byId }: { order: string[]; byId: Map<string, SortableItem> }) {
  const marker = useSlide(order.join('\u0000'));
  return (
    <>
      <span ref={marker} hidden />
      {order.map((id) => {
        const item = byId.get(id);
        return item ? (
          <parts.Item key={id} value={id} data-slide-id={id} className="ui-sortable-item">
            {grip}
            <span className="ui-grow">{item.content}</span>
          </parts.Item>
        ) : null;
      })}
    </>
  );
}
