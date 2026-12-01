'use client';
import { useFieldControl } from '@ui-sdk/react/field';

/**
 * For a control the UI SDK does not join to a `Field` by itself (a slider's thumb, a code's hidden input, a text area
 * with suggestions): inside a Field it takes the field's id and is named by the field's label; outside one it keeps
 * its own id and `aria-label`.
 */
export function useFieldLink<T extends { id?: string; 'aria-label'?: string }>(own: T): T {
  const field = useFieldControl({ id: own.id });
  if (!field) return own;
  // The field's label names it; an aria-label of its own would win over the label, so it goes.
  const { 'aria-label': _label, ...rest } = own;
  return field.props(rest) as unknown as T;
}
