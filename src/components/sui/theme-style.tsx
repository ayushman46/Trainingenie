import { themeCss } from './theme';

/**
 * Applies a saved theme to the whole tool. Put it in `<head>` of the root layout, and switch the theme on at `<html>`
 * with `themeAttributes(theme)`. Works on the server; the values are checked, so a database value is safe to pass.
 * @example
 *   <html lang="en" {...themeAttributes(settings.theme)} suppressHydrationWarning>
 *     <head><ThemeStyle theme={settings.theme} /></head>
 */
export function ThemeStyle({ theme }: {
  /** The saved theme settings (from ThemeEditor or the database); unknown values are ignored. */
  theme: unknown;
}) {
  return <style data-supply-ui-theme="" dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />;
}
