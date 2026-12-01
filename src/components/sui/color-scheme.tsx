'use client';
import { createColorScheme, createLocalStorage } from '@ui-sdk/core';
import { Preferences, usePreference } from '@ui-sdk/react/preferences';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import type { ReactNode } from 'react';
import { cn } from './cn';
import { useMessages, useUILocale } from './messages';

/**
 * The person's own choice of light or dark, kept in their browser. "system" leaves the look as the tool's owner set it.
 * It is put on <html> as `data-color-scheme`, which the stylesheet reads.
 */
export const colorScheme = createColorScheme({ storage: createLocalStorage('supply-ui-color-scheme'), global: true });

/**
 * Put it around the page in the root layout, at the top of <body>, when the tool has a <ColorSchemeSwitch>: the
 * person's saved choice is then applied before the page is drawn, so a dark page never flashes light. The layout's
 * <html> needs `suppressHydrationWarning`, because the choice is written on it before React starts.
 */
export function ColorSchemeProvider({ children, nonce }: { children?: ReactNode; nonce?: string }) {
  return (
    <Preferences preferences={[colorScheme]} nonce={nonce}>
      {children}
    </Preferences>
  );
}

export type ColorSchemeSwitchProps = {
  /** The three choices, in words. */
  labels?: { system: string; light: string; dark: string };
  className?: string;
  'aria-label'?: string;
};

/**
 * Lets the person using the tool choose light or dark for themselves. Their choice wins over the owner's look on
 * their own device only. Put it once, in the account menu or the footer, with <ColorSchemeProvider> in the root layout.
 */
export function ColorSchemeSwitch({ labels = { system: 'Auto', light: 'Light', dark: 'Dark' }, className, 'aria-label': named }: ColorSchemeSwitchProps) {
  const m = useMessages();
  const label = named ?? m.appearance;
  const { value } = usePreference(colorScheme);
  return (
    <Preferences preferences={[colorScheme]}>
      <SegmentedControl
        aria-label={label}
        value={value}
        onValueChange={(next) => {
          if (next === 'system' || next === 'light' || next === 'dark') colorScheme.set(next);
        }}
        className={cn('ui-segmented', className)}
      >
        {(['system', 'light', 'dark'] as const).map((choice) => (
          <SegmentedControlItem key={choice} value={choice} className="ui-segmented-item">
            {labels[choice]}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </Preferences>
  );
}
