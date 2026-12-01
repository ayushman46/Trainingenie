/*
 * Helpers that come straight from UI SDK (ui-sdk.dev), passed on so a tool finds them in one place.
 * Everything else the SDK has is imported from it directly: its docs are in node_modules/@ui-sdk/react/docs/.
 */

/** Keyboard shortcuts: `useShortcut('mod+k', open)` runs on Cmd+K or Ctrl+K, and `formatShortcut('mod+k')` writes it the way the person's computer shows it. */
export { formatShortcut, useShortcut, useShortcutHint } from '@ui-sdk/react/shortcuts';

/** Options loaded from a server while the person types: waits for a pause, drops answers that arrive too late, and reports loading and errors. For <Autocomplete> and <Combobox>. */
export { useAsyncOptions } from '@ui-sdk/react/async-options';

/** Search matching: `fuzzyScore` ranks a text against what was typed, `matchSegments` splits it into matching and other pieces to draw. */
export { fuzzyScore, matchSegments } from '@ui-sdk/react/text-match';

/** A choice the person makes once and keeps (a view, an open sidebar): `createPreference` holds and saves it, `usePreference` reads it in a component. */
export { createLocalStorage, createPreference } from '@ui-sdk/core';
export { Preferences, usePreference } from '@ui-sdk/react/preferences';

/** Says a message to screen readers without showing it: "3 results". */
export { announce } from '@ui-sdk/core';
