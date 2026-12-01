'use client';
import { useEffect, useState } from 'react';
import { cn } from './cn';
import { ColorPicker } from './advanced';
import { defaultTheme, hexColor, normalizeTheme, themeCode, themeFonts, themeFromCode, themeGreys, themePages, themeRanges, themeStyles, themeVars, themeWidths, type Theme, type ThemeNumber } from './theme';
import { useMessages, useUILocale } from './messages';

const SLIDERS: Array<{ key: ThemeNumber; label: string; hint: string; show: (v: number) => string }> = [
  { key: 'radius', label: 'Corners', hint: 'From square to round', show: (v) => `${v}px` },
  { key: 'density', label: 'Size', hint: 'From regular to large', show: (v) => `${Math.round(v * 100)}%` },
  { key: 'stroke', label: 'Icons', hint: 'From thin to bold lines', show: (v) => String(v) },
];

/** Ready-made brand colours, for a quick start. */
export const themeBrands = ['#c6f135', '#111111', '#2563eb', '#7c3aed', '#e11d48', '#f97316', '#eab308', '#15803d'];

const MODES: Array<{ value: Theme['mode']; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'Auto' },
];

export type ThemeEditorProps = {
  /** The saved theme (anything `normalizeTheme` accepts). */
  defaultValue?: unknown;
  /** Runs with the whole theme each time a choice or a slider changes it. */
  onChange?: (theme: Theme) => void;
  /** Name of the hidden form field that carries the theme as JSON. */
  name?: string;
  className?: string;
};

/**
 * The look as a theme, three plain choices (a brand colour, the greys, the page) and a few sliders. The page follows live.
 * Inside a <form>, the theme is sent as JSON under `name`; pass the saved value to <ThemeStyle>.
 */
export function ThemeEditor({ defaultValue, onChange, name = 'theme', className }: ThemeEditorProps) {
  const m = useMessages();
  const [theme, setTheme] = useState<Theme>(() => normalizeTheme(defaultValue));

  // Live preview: the same variables <ThemeStyle> writes, set on <html>.
  useEffect(() => {
    const root = document.documentElement;
    const vars = themeVars(theme);
    const before = root.getAttribute('data-ui-style');
    for (const [k, v] of vars) root.style.setProperty(k, v);
    root.setAttribute('data-ui-style', theme.style);
    return () => {
      for (const [k] of vars) root.style.removeProperty(k);
      if (before === null) root.removeAttribute('data-ui-style');
      else root.setAttribute('data-ui-style', before);
    };
  }, [theme]);

  const [pasted, setPasted] = useState('');
  const [wrong, setWrong] = useState(false);
  const applyCode = () => {
    const next = themeFromCode(pasted);
    setWrong(!next);
    if (next) {
      setTheme(next);
      onChange?.(next);
      setPasted('');
    }
  };

  const update = (patch: Partial<Theme>) => {
    const next = normalizeTheme({ ...theme, ...patch });
    setTheme(next);
    onChange?.(next);
  };

  return (
    <div className={cn('ui-stack', className)}>
      <input type="hidden" name={name} value={JSON.stringify(theme)} />
      <div className="ui-field">
        <span className="ui-label" id={`${name}-style`}>{m.themeStyle}</span>
        <div className="ui-segmented" role="radiogroup" aria-labelledby={`${name}-style`}>
          {themeStyles.map((s) => (
            <label key={s.value} className="ui-segmented-item">
              <input type="radio" name={`${name}-style`} checked={theme.style === s.value} onChange={() => update({ style: s.value })} />
              {s.label}
            </label>
          ))}
        </div>
        <p className="ui-hint">{themeStyles.find((s) => s.value === theme.style)?.description}</p>
      </div>
      <div className="ui-field">
        <span className="ui-row ui-row--between ui-row--nowrap">
          <span className="ui-label">{m.brandColour}</span>
          <span className="ui-mono ui-small ui-muted">{theme.brand}</span>
        </span>
        <ColorPicker
          aria-label={m.brandColour}
          value={theme.brand}
          swatches={themeBrands}
          onValueChange={(colour) => {
            const brand = hexColor(colour);
            if (brand) update({ brand });
          }}
        />
      </div>
      <div className="ui-field">
        <span className="ui-label" id={`${name}-greys`}>{m.greys}</span>
        <div className="ui-segmented" role="radiogroup" aria-labelledby={`${name}-greys`}>
          {themeGreys.map((g) => (
            <label key={g.value} className="ui-segmented-item">
              <input type="radio" name={`${name}-greys`} checked={theme.greys === g.value} onChange={() => update({ greys: g.value })} />
              {g.label}
            </label>
          ))}
        </div>
      </div>
      <div className="ui-field">
        <span className="ui-label" id={`${name}-page`}>{m.pageColour}</span>
        <div className="ui-segmented" role="radiogroup" aria-labelledby={`${name}-page`}>
          {themePages.map((page) => (
            <label key={page.value} className="ui-segmented-item">
              <input type="radio" name={`${name}-page`} checked={theme.page === page.value} onChange={() => update({ page: page.value })} />
              {page.label}
            </label>
          ))}
        </div>
      </div>
      <div className="ui-field">
        <span className="ui-label" id={`${name}-width`}>{m.pageWidth}</span>
        <div className="ui-segmented" role="radiogroup" aria-labelledby={`${name}-width`}>
          {themeWidths.map((w) => (
            <label key={w.value} className="ui-segmented-item">
              <input type="radio" name={`${name}-width`} checked={theme.width === w.value} onChange={() => update({ width: w.value })} />
              {w.label}
            </label>
          ))}
        </div>
      </div>
      {SLIDERS.map(({ key, label, hint, show }) => {
        const { min, max, step } = themeRanges[key];
        return (
          <label key={key} className="ui-field">
            <span className="ui-row ui-row--between ui-row--nowrap">
              <span className="ui-label">{label}</span>
              <span className="ui-mono ui-small ui-muted">{show(theme[key])}</span>
            </span>
            <input
              type="range"
              className="ui-range"
              min={min}
              max={max}
              step={step}
              value={theme[key]}
              aria-description={hint}
              onChange={(e) => update({ [key]: Number(e.target.value) })}
              style={{ ['--value' as string]: ((theme[key] - min) / (max - min)) * 100 }}
            />
          </label>
        );
      })}
      <div className="ui-field">
        <span className="ui-label" id={`${name}-font`}>{m.fonts}</span>
        <div className="ui-segmented" role="radiogroup" aria-labelledby={`${name}-font`}>
          {themeFonts.map((f) => (
            <label key={f.value} className="ui-segmented-item">
              <input type="radio" name={`${name}-font`} checked={theme.font === f.value} onChange={() => update({ font: f.value })} />
              {f.label}
            </label>
          ))}
        </div>
      </div>
      <div className="ui-field">
        <span className="ui-label" id={`${name}-mode`}>{m.lightOrDark}</span>
        <div className="ui-segmented" role="radiogroup" aria-labelledby={`${name}-mode`}>
          {MODES.map((m) => (
            <label key={m.value} className="ui-segmented-item">
              <input type="radio" name={`${name}-mode`} checked={theme.mode === m.value} onChange={() => update({ mode: m.value })} />
              {m.label}
            </label>
          ))}
        </div>
      </div>
      <div className="ui-field">
        <label className="ui-label" htmlFor={`${name}-code`}>{m.themeCode}</label>
        <div className="ui-input-group">
          <input
            id={`${name}-code`}
            placeholder={themeCode(theme)}
            value={pasted}
            aria-invalid={wrong || undefined}
            spellCheck={false}
            onChange={(e) => {
              setPasted(e.target.value);
              setWrong(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyCode();
              }
            }}
          />
          <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" disabled={!pasted.trim()} onClick={applyCode}>
            Apply
          </button>
        </div>
        {wrong ? (
          <p className="ui-error" role="alert">That is not a theme code. It starts with sui2-.</p>
        ) : (
          <p className="ui-hint">Design a look at supply.family/ui and paste its code here. This look is <span className="ui-mono">{themeCode(theme)}</span></p>
        )}
      </div>
      <div>
        <button type="button" className="ui-btn ui-btn--sm" onClick={() => update(defaultTheme)}>
          Back to the default look
        </button>
      </div>
    </div>
  );
}
