'use client';
import type { ReactNode } from 'react';
import { createChange, createRovingFocus, createTransfer, definePrimitive, type TransferDraft, type TransferLists } from '@ui-sdk/core';
import { createParts } from '@ui-sdk/react/primitive';
import { cn } from './cn';
import { useSlide } from './slide';

/** Where a card went: which card, from which column to which, and its place there (from 0). */
export type BoardMove = { card: string; from: string; to: string; index: number };

type BoardOptions = {
  value?: TransferLists;
  defaultValue?: TransferLists;
  onValueChange?: (value: TransferLists, details: Partial<BoardMove> & { key?: string }) => void;
  /** The most cards a column takes. */
  limits?: { [column: string]: number | undefined };
  /** What screen readers call each column. */
  labels?: { [column: string]: string };
};

/*
 * The behaviour, put together from UI SDK's own pieces: createTransfer moves a card within a column or to another one
 * (by dragging, or Space, the arrows, Space), createRovingFocus gives the board one tab stop, and createChange reports
 * each move so the tool can save it or refuse it. An assistant can move a card too: `move` is offered to it.
 */
const board = definePrimitive({
  name: 'board',
  options: { value: 'value', defaultValue: 'value', onValueChange: 'callback', limits: 'value', labels: 'value' },
  controlled: ['value'],
  state: (options: BoardOptions) => ({
    value: options.value ?? options.defaultValue ?? {},
    moving: null as TransferDraft | null,
    focused: null as string | null,
  }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange(context);
    const roving = createRovingFocus(context, { slot: 'card', key: 'focused' });
    const transfer = createTransfer(context, {
      key: 'value',
      draft: 'moving',
      set: (value, details) => change('value', value, details),
      accepts: (card, column) => {
        const limit = context.options().limits?.[column];
        return limit === undefined || (context.store.get().value[column] ?? []).filter((other) => other !== card).length < limit;
      },
      listLabel: (column) => context.options().labels?.[column],
    });
    return { roving, transfer, move: (card: string, column: string, index = 0) => transfer.move(card, column, index) };
  },
  slots: (slot) => ({
    root: slot({
      role: 'group',
      attrs: () => ({ 'aria-roledescription': 'board' }),
      // What the board renders from: the columns as they are while a card moves, else the saved ones.
      state: (state, part) => ({ lists: part.api.transfer.lists(state) }),
    }),
    column: slot<{ value: string }>({
      props: { value: 'string' },
      role: 'listbox',
      focus: { none: 'the cards take focus, each one a stop the arrows move between' },
      keys: { none: 'the cards handle the keys' },
      bind: (el, part) => part.api.transfer.bindList(el, part.props.value),
    }),
    card: slot<{ value: string }>({
      props: { value: 'string' },
      role: 'option',
      focus: 'roving',
      press: { none: 'a card is picked up with Space or by dragging, not by a click' },
      attrs: (state, part) => ({
        tabindex: part.api.roving.tabIndex(state, part),
        'aria-selected': String(state.moving?.key === part.key),
        'aria-roledescription': 'card',
        'data-grabbed': part.api.transfer.moving(state, part.key) ? '' : undefined,
        'data-dragging': part.api.transfer.dragging(state, part.key) ? '' : undefined,
      }),
      on: {
        keydown: (event, { el, api, key }) => {
          if (!api.transfer.keydown(event, key) && el) api.roving.keydown(event, el);
        },
        pointerdown: (event, { api, key }) => api.transfer.pointerdown(event, key),
      },
      bind: (el, part) => {
        const cleanups = [part.api.roving.bind(el, part), part.api.transfer.bindItem(el, part.key)];
        return () => cleanups.forEach((cleanup) => cleanup());
      },
    }),
  }),
  agent: { actions: ['move'] },
});

const parts = createParts(board, { root: 'div', column: 'div', card: 'div' });

export type BoardColumn = {
  id: string;
  /** The column's name: "To do". */
  title: string;
  /** The most cards it takes. A full column refuses another card. */
  limit?: number;
};

export type BoardCard = { id: string; content: ReactNode };

export type BoardProps = {
  /** The columns, in order: each an `id`, a `title` and, if it has one, the `limit` of cards it takes. */
  columns: BoardColumn[];
  /** Every card on the board. Each needs an `id` that is unique on the board and stays the same when it moves. */
  cards: BoardCard[];
  /** Which cards are in which column, in order: `{ todo: ['a', 'b'], done: [] }`. Pass it, with `onValueChange`, to keep it in the tool's own state. */
  value?: { [column: string]: string[] };
  defaultValue?: { [column: string]: string[] };
  /** Runs after a card is dropped, with every column and what moved. Save it here. */
  onValueChange?: (value: { [column: string]: string[] }, move: BoardMove) => void;
  className?: string;
  /** What the board holds: "Bookings by status". */
  'aria-label': string;
};

/**
 * Columns of cards that are moved by dragging, or with the keyboard: Space picks a card up, Left and Right change the
 * column, Up and Down its place, Space drops it, Escape puts it back. Built from UI SDK's behaviours: read this file as
 * the pattern for a component the kit does not have.
 */
export function Board({ columns, cards, value, defaultValue, onValueChange, className, ...aria }: BoardProps) {
  const byId = new Map(cards.map((card) => [card.id, card]));
  const limits = Object.fromEntries(columns.map((column) => [column.id, column.limit]));
  const labels = Object.fromEntries(columns.map((column) => [column.id, column.title]));
  return (
    <parts.Root
      value={value}
      defaultValue={defaultValue}
      limits={limits}
      labels={labels}
      onValueChange={(next, details) => onValueChange?.(next, { card: details.key ?? '', from: details.from ?? '', to: details.to ?? '', index: details.index ?? 0 })}
      className={cn('ui-board', className)}
      {...aria}
    >
      {(state) => <Columns columns={columns} lists={state.lists} byId={byId} />}
    </parts.Root>
  );
}

/** The columns; when a card moves, the cards that moved slide to their new places, also across columns (useSlide). */
function Columns({ columns, lists, byId }: { columns: BoardColumn[]; lists: TransferLists; byId: Map<string, BoardCard> }) {
  const marker = useSlide(columns.map((column) => `${column.id}:${(lists[column.id] ?? []).join(',')}`).join('|'));
  return (
    <>
      <span ref={marker} hidden />
      {columns.map((column) => {
          const held = lists[column.id] ?? [];
          return (
            <section key={column.id} className="ui-board-column" data-full={column.limit !== undefined && held.length >= column.limit ? '' : undefined}>
              <header className="ui-board-head">
                <span className="ui-truncate">{column.title}</span>
                <span className="ui-count ui-count--muted">{column.limit === undefined ? held.length : `${held.length}/${column.limit}`}</span>
              </header>
              <parts.Column value={column.id} aria-label={column.title} className="ui-board-list">
                {held.map((id) => {
                  const card = byId.get(id);
                  return card ? (
                    <parts.Card key={id} value={id} data-slide-id={id} className="ui-board-card">
                      {card.content}
                    </parts.Card>
                  ) : null;
                })}
              </parts.Column>
            </section>
          );
        })}
    </>
  );
}
