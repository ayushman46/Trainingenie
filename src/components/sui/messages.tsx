'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

/**
 * Every word the kit writes by itself: the names of its buttons and regions, its empty results, its hints. English
 * ships; a project in another language passes its own to <UIProvider messages={…}> once, in the root layout. A word
 * a component is given by its own prop (an aria-label, a placeholder) always wins over these.
 */
export const messages = {
  breadcrumb: 'Breadcrumb',
  pages: 'Pages',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  page: (n: number) => `Page ${n}`,
  toolbar: 'Formatting',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  month: 'Month',
  year: 'Year',
  endDate: 'End date',
  clearDate: 'Clear the date',
  openCalendar: 'Open the calendar',
  gallery: 'Gallery',
  choosePage: 'Choose a page',
  previous: 'Previous',
  next: 'Next',
  loading: 'Loading',
  search: 'Search',
  searchPlaceholder: 'Search…',
  nothingFound: 'Nothing found',
  clear: 'Clear',
  showOptions: 'Show the options',
  remove: (what: string) => `Remove ${what}`,
  less: 'Less',
  more: 'More',
  capsLock: 'Caps Lock is on',
  dropFile: 'Drop a file here, or paste it',
  chooseFile: 'Choose a file',
  files: 'Files',
  code: 'Code',
  copy: 'Copy',
  copied: 'Copied',
  colour: 'Colour',
  colourValue: (label: string) => `${label}, as a value`,
  pickFromScreen: 'Pick a colour from the screen',
  readyColours: 'Ready-made colours',
  cropPicture: 'Crop the picture',
  zoom: 'Zoom',
  turnQuarter: 'Turn a quarter',
  mirror: 'Mirror',
  resizePanel: 'Resize the panel',
  mainMenu: 'Main',
  openMenu: 'Open the menu',
  closeMenu: 'Close the menu',
  appearance: 'Appearance',
  timeline: 'Timeline',
  name: 'Name',
  themeStyle: 'Theme',
  brandColour: 'Brand colour',
  greys: 'Greys',
  pageColour: 'Page',
  pageWidth: 'Page width',
  fonts: 'Fonts',
  lightOrDark: 'Light or dark',
  themeCode: 'Theme code',
  // Checklist and notifications, for screen readers.
  done: ', done',
  notYet: ', not yet',
  unread: ' (not read)',
  // FileDrop: why a file was not added.
  fileType: 'this kind of file is not accepted',
  fileTooLarge: 'it is too large',
  fileTooSmall: 'it is too small',
  tooManyFiles: 'there are too many files',
  fileNotAdded: (name: string, reasons: string) => `${name} was not added: ${reasons}.`,
  // AI assistants (AgentBridge, AgentActivity).
  assistantAsk: 'Let the assistant do this?',
  allow: 'Allow',
  notNow: 'Not now',
  nothingChanged: 'Nothing has been changed yet',
  undoAssistant: 'Undo what the assistant did',
  byAssistant: 'Assistant',
  byTool: 'The tool',
  byYou: 'You',
  aControl: 'A control',
  hidden: 'hidden',
  on: 'on',
  off: 'off',
  nothing: 'nothing',
};

export type Messages = typeof messages;

type UI = { locale?: string; messages: Messages };
const Context = createContext<UI>({ messages });

/**
 * The language of the kit's own words and of its dates and numbers, set once for the whole app, around its content in
 * the root layout. Words left out stay English. Without `locale`, dates follow the page's `<html lang>`.
 * @example <UIProvider locale="de" messages={{ nextPage: 'Nächste Seite', … }}>{children}</UIProvider>
 */
export function UIProvider({ locale, messages: own, children }: {
  /** The language for dates and numbers, as a BCP 47 tag: `"de"`, `"en-GB"`. Left out, the page's `<html lang>` is used. */
  locale?: string;
  /** The kit's own words in that language, by key; the ones left out stay English. */
  messages?: Partial<Messages>;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ locale, messages: { ...messages, ...own } }), [locale, own]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** The kit's words in the app's language (from <UIProvider>), for a component of your own that needs the same ones. */
export function useMessages(): Messages {
  return useContext(Context).messages;
}

/** The app's locale from <UIProvider>, or undefined (then UI SDK follows the page's `<html lang>`). */
export function useUILocale(): string | undefined {
  return useContext(Context).locale;
}
