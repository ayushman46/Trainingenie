/**
 * The theme: the few choices the whole look comes from.
 * <ThemeStyle> applies it. It travels as a theme code (see below).
 */
export type Theme = {
  /** The theme: what things are made of (depth, edges, sheen). `simple` is flat layers and soft lines. See `themeStyles`. */
  style: ThemeStyleName;
  /** The brand colour, as picked: "#c6f135". Used for the main action, links, progress and charts. */
  brand: string;
  /** The greys: pure (`neutral`), a little `warm` or `cool`, or carrying a little of the `brand` colour. */
  greys: 'neutral' | 'warm' | 'cool' | 'brand';
  /** The page behind the cards: `white`, `soft` grey or `grey`. */
  page: 'white' | 'soft' | 'grey';
  /** Corner radius in px, 0 (square) – 28 (very round). Controls become pills from 20. */
  radius: number;
  /** Size of controls, gaps and text, 1 (regular) – 1.3 (large). */
  density: number;
  /** Line weight of icons, 1 (thin) – 2.5 (bold). */
  stroke: number;
  /** `light` by default; `system` follows the visitor's device. */
  mode: 'light' | 'dark' | 'system';
  /** The font pair: `inter` is Inter with Reddit Mono, `dm` is DM Sans with Courier Prime. */
  font: 'inter' | 'dm';
  /** How wide the page's content runs: `narrow`, `regular`, `wide`, or `full` (the whole window, less its side room). */
  width: 'narrow' | 'regular' | 'wide' | 'full';
};

/**
 * The themes, in the order an editor shows them. Each one is a file in src/css/themes/ named by its value, which
 * sets the Material tokens; the build checks that the two lists agree. Adding one is described in themes/simple.css.
 */
export const themeStyles = [
  { value: 'simple', label: 'Simple', description: 'Flat layers, soft lines, depth only on what floats' },
] as const satisfies ReadonlyArray<{ value: string; label: string; description: string }>;

export type ThemeStyleName = (typeof themeStyles)[number]['value'];

/** The font pairs a theme can pick, in the order an editor shows them. */
export const themeFonts: Array<{ value: Theme['font']; label: string; sans: string; mono: string }> = [
  { value: 'inter', label: 'Inter + Reddit Mono', sans: 'var(--ui-font-inter)', mono: 'var(--ui-font-reddit-mono)' },
  { value: 'dm', label: 'DM Sans + Courier Prime', sans: 'var(--ui-font-dm-sans)', mono: 'var(--ui-font-courier-prime)' },
];

/** The greys a theme can pick: the hue they lean to (the brand's own when left out) and how much of it they carry. */
export const themeGreys: Array<{ value: Theme['greys']; label: string; hue?: number; tint: number }> = [
  { value: 'neutral', label: 'Neutral', tint: 0 },
  { value: 'warm', label: 'Warm', hue: 70, tint: 0.012 },
  { value: 'cool', label: 'Cool', hue: 250, tint: 0.012 },
  { value: 'brand', label: 'Brand', tint: 0.014 },
];

/** The pages a theme can pick, with how grey each is behind the cards. */
export const themePages: Array<{ value: Theme['page']; label: string; shade: number }> = [
  // Named by how bright the page is, so the words fit light and dark alike (in dark, Bright is the lightest dark).
  { value: 'white', label: 'Bright', shade: 0 },
  { value: 'soft', label: 'Soft', shade: 0.7 },
  { value: 'grey', label: 'Deep', shade: 1.5 },
];

/** The page widths a theme can pick, and the most the page column takes. */
export const themeWidths: Array<{ value: Theme['width']; label: string; max: string }> = [
  { value: 'narrow', label: 'Narrow', max: '960px' },
  { value: 'regular', label: 'Regular', max: '1120px' },
  { value: 'wide', label: 'Wide', max: '1320px' },
  { value: 'full', label: 'Full', max: 'none' },
];

export const themeRanges = {
  radius: { min: 0, max: 28, step: 1 },
  density: { min: 1, max: 1.3, step: 0.05 },
  stroke: { min: 1, max: 2.5, step: 0.25 },
} as const;

export type ThemeNumber = keyof typeof themeRanges;

/* ── Colour: a hex colour and its lightness, strength and hue (OKLCH) ── */

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** A colour as "#rrggbb", or null when the text is not a hex colour. */
export function hexColor(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const text = input.trim().toLowerCase().replace(/^#/, '');
  if (/^[0-9a-f]{6}$/.test(text)) return `#${text}`;
  if (/^[0-9a-f]{3}$/.test(text)) return `#${text.replace(/./g, '$&$&')}`;
  return null;
}

/** The lightness (0–1), strength (0–0.4) and hue (0–360) of a hex colour. */
export function colorNumbers(hex: string): { l: number; c: number; h: number } {
  const clean = hexColor(hex) ?? '#000000';
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(clean.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const c = Math.hypot(a, bb);
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c,
    h: c < 0.0005 ? 0 : (Math.atan2(bb, a) * 180) / Math.PI + (bb < 0 ? 360 : 0),
  };
}

function rgbOf(l: number, c: number, h: number): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const ll = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const ss = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * ll - 3.3077115913 * mm + 0.2309699292 * ss,
    -1.2684380046 * ll + 2.6097574011 * mm - 0.3413193965 * ss,
    -0.0041960863 * ll - 0.7034186147 * mm + 1.707614701 * ss,
  ];
}

/** The hex colour of a lightness, strength and hue. A colour screens cannot show keeps its lightness and hue and loses strength. */
export function colorFromNumbers(l: number, c: number, h: number): string {
  const fits = (rgb: number[]) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);
  let strength = c;
  if (!fits(rgbOf(l, c, h))) {
    let low = 0;
    let high = c;
    for (let i = 0; i < 24; i++) {
      strength = (low + high) / 2;
      if (fits(rgbOf(l, strength, h))) low = strength;
      else high = strength;
    }
    strength = low;
  }
  return `#${rgbOf(l, strength, h)
    .map((v) => Math.round(Math.min(1, Math.max(0, toGamma(Math.min(1, Math.max(0, v))))) * 255).toString(16).padStart(2, '0'))
    .join('')}`;
}

export const defaultTheme: Theme = {
  style: 'simple',
  brand: colorFromNumbers(0.881, 0.2, 122),
  greys: 'neutral',
  page: 'soft',
  radius: 12,
  density: 1,
  stroke: 1.75,
  mode: 'light',
  font: 'inter',
  width: 'regular',
};

/*
 * A theme code is the whole theme as one short word, for passing a look around:
 *   sui2-bc6f135-gn-ps-r20-d100-s150-ml
 * b the brand colour, as six hex digits · g the greys: n neutral, w warm, c cool, b brand · p the page: w white,
 * s soft grey, g grey · r corners in px · d size ×100 · s icon weight ×100 · m light, dark or auto (l/d/a).
 * f the font pair: fd is DM Sans with Courier Prime; left out (or fi) is Inter with Reddit Mono.
 * t the theme, by its value (t3d); left out is Simple.
 * w the page width: wn narrow, ww wide, wf full; left out (or wr) is regular.
 * A part that is left out keeps its default. Codes that start with sui1 (from before) are still read.
 * It is made on https://www.supply.family/ui/ (Customize → Copy for your AI).
 */
const CODE_PREFIX = 'sui2';
const OLD_PREFIX = 'sui1';
const CODE_KEYS: Array<[string, ThemeNumber, number]> = [
  ['r', 'radius', 1],
  ['d', 'density', 100],
  ['s', 'stroke', 100],
];

/** The theme as a short code. */
export function themeCode(input: unknown): string {
  const t = normalizeTheme(input);
  const parts = [
    CODE_PREFIX,
    `b${t.brand.slice(1)}`,
    `g${t.greys[0]}`,
    `p${t.page[0]}`,
    ...CODE_KEYS.map(([letter, key, scale]) => `${letter}${Math.round(t[key] * scale)}`),
    `m${t.mode === 'dark' ? 'd' : t.mode === 'system' ? 'a' : 'l'}`,
  ];
  if (t.font === 'dm') parts.push('fd');
  if (t.width !== defaultTheme.width) parts.push(`w${t.width[0]}`);
  if (t.style !== defaultTheme.style) parts.push(`t${t.style}`);
  return parts.join('-');
}

/** Reads a theme code, new or old. Returns null when the text is not one. */
export function themeFromCode(code: string): Theme | null {
  const parts = code.trim().toLowerCase().split('-');
  if (parts[0] === OLD_PREFIX) return normalizeTheme(oldCode(parts.slice(1)));
  if (parts[0] !== CODE_PREFIX) return null;
  const raw: { [key: string]: unknown } = {};
  for (const part of parts.slice(1)) {
    const letter = part[0];
    const rest = part.slice(1);
    const found = CODE_KEYS.find(([l]) => l === letter);
    if (letter === 'b' && hexColor(rest)) raw.brand = hexColor(rest);
    else if (letter === 'g') raw.greys = themeGreys.find((g) => g.value[0] === rest)?.value;
    else if (letter === 'p') raw.page = themePages.find((p) => p.value[0] === rest)?.value;
    else if (found && /^\d+$/.test(rest)) raw[found[1]] = Number(rest) / found[2];
    else if (letter === 'f') raw.font = rest === 'd' ? 'dm' : 'inter';
    else if (letter === 'm') raw.mode = rest === 'd' ? 'dark' : rest === 'a' ? 'system' : 'light';
    else if (letter === 't') raw.style = rest;
    else if (letter === 'w') raw.width = themeWidths.find((w) => w.value[0] === rest)?.value;
  }
  return normalizeTheme(raw);
}

/* ── Themes from before: a hue, a strength and a tone instead of a colour ── */

/** A sui1 code as the numbers it held: h hue · c strength ×100 · o (tone + 1) ×100 · t tint ×1000 · b shade ×100. */
function oldCode(parts: string[]): { [key: string]: unknown } {
  const keys: { [letter: string]: [string, number, number] } = {
    h: ['hue', 1, 0], c: ['chroma', 100, 0], o: ['tone', 100, 1], t: ['tint', 1000, 0], r: ['radius', 1, 0], d: ['density', 100, 0], s: ['stroke', 100, 0], b: ['shade', 100, 0],
  };
  const raw: { [key: string]: unknown } = {};
  for (const part of parts) {
    const letter = part[0];
    const rest = part.slice(1);
    const found = keys[letter];
    if (found && /^\d+$/.test(rest)) raw[found[0]] = Number(rest) / found[1] - found[2];
    else if (letter === 'n' && rest === '1') raw.neutral = true;
    else if (letter === 'f') raw.font = rest === 'd' ? 'dm' : 'inter';
    else if (letter === 'm') raw.mode = rest === 'd' ? 'dark' : rest === 'a' ? 'system' : 'light';
  }
  if (raw.hue === undefined) raw.hue = 122;
  return raw;
}

const number = (value: unknown, fallback: number) => (value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value)) ? Number(value) : fallback);

/** The colour, greys and page an old theme meant, worked out the way the old system did. */
function fromOld(raw: { [key: string]: unknown }): Pick<Theme, 'brand' | 'greys' | 'page'> {
  const hue = number(raw.hue, 122);
  const tone = Math.min(1, Math.max(-1, number(raw.tone, 0)));
  const chroma = raw.neutral === true || raw.neutral === 'true' ? 0 : Math.min(0.3, Math.max(0, number(raw.chroma, 0.2)));
  const natural = 0.5 + 0.4 * Math.max(0, Math.cos(((hue - 108) * Math.PI) / 180)) ** 1.6;
  const toned = natural + Math.max(0, tone) * (0.95 - natural) + Math.min(0, tone) * (natural - 0.35);
  const brand = chroma < 0.02 ? colorFromNumbers(0.2 + Math.max(0, tone) * 0.75, 0, 0) : colorFromNumbers(toned, chroma * (1 - Math.max(0, tone) * 0.7), hue);
  const shade = number(raw.shade, 1);
  return {
    brand,
    greys: number(raw.tint, 0.004) < 0.008 ? 'neutral' : 'brand',
    page: shade < 0.4 ? 'white' : shade < 1.25 ? 'soft' : 'grey',
  };
}

/** Turns anything (a saved value, a form post, a theme code, a theme from before) into a safe, complete theme. */
export function normalizeTheme(input: unknown): Theme {
  let raw: { [key: string]: unknown } = {};
  if (typeof input === 'string' && /^sui[12]-/.test(input.trim().toLowerCase())) {
    return themeFromCode(input) ?? { ...defaultTheme };
  }
  if (typeof input === 'string') {
    try {
      raw = JSON.parse(input) ?? {};
    } catch {
      raw = {};
    }
  } else if (input && typeof input === 'object') {
    raw = input as { [key: string]: unknown };
  }
  const theme: Theme = { ...defaultTheme };
  if (hexColor(raw.brand)) {
    theme.brand = hexColor(raw.brand) as string;
    theme.greys = themeGreys.find((g) => g.value === raw.greys)?.value ?? defaultTheme.greys;
    theme.page = themePages.find((p) => p.value === raw.page)?.value ?? defaultTheme.page;
  } else if (raw.hue !== undefined || raw.chroma !== undefined || raw.neutral !== undefined) {
    Object.assign(theme, fromOld(raw));
  } else {
    theme.greys = themeGreys.find((g) => g.value === raw.greys)?.value ?? defaultTheme.greys;
    theme.page = themePages.find((p) => p.value === raw.page)?.value ?? defaultTheme.page;
  }
  for (const key of Object.keys(themeRanges) as ThemeNumber[]) {
    const { min, max } = themeRanges[key];
    theme[key] = Math.round(Math.min(max, Math.max(min, number(raw[key], defaultTheme[key]))) * 1000) / 1000;
  }
  theme.mode = raw.mode === 'dark' || raw.mode === 'system' ? raw.mode : 'light';
  theme.font = raw.font === 'dm' ? 'dm' : 'inter';
  theme.width = themeWidths.find((w) => w.value === raw.width)?.value ?? defaultTheme.width;
  // A theme this copy of the kit does not have (made with a newer one) falls back to Simple.
  theme.style = themeStyles.find((s) => s.value === raw.style)?.value ?? defaultTheme.style;
  return theme;
}

const round = (n: number, places: number) => String(Math.round(n * 10 ** places) / 10 ** places);

/** The CSS variables of a theme, as [name, value] pairs. */
export function themeVars(input: unknown): Array<[string, string]> {
  const t = normalizeTheme(input);
  const font = themeFonts.find((f) => f.value === t.font) ?? themeFonts[0];
  const { l, c, h } = colorNumbers(t.brand);
  const greys = themeGreys.find((g) => g.value === t.greys) ?? themeGreys[0];
  const page = themePages.find((p) => p.value === t.page) ?? themePages[1];
  const width = themeWidths.find((w) => w.value === t.width) ?? themeWidths[1];
  return [
    ['--ui-brand-l', round(l, 4)],
    ['--ui-chroma', round(c, 4)],
    ['--ui-hue', round(h, 1)],
    ['--ui-grey-hue', round(greys.hue ?? h, 1)],
    // Greys that follow a brand without colour have nothing to carry.
    ['--ui-tint', String(greys.hue === undefined && c < 0.02 ? 0 : greys.tint)],
    ['--ui-shade', String(page.shade)],
    ['--ui-radius', `${t.radius}px`],
    ['--ui-density', String(t.density)],
    ['--ui-icon-stroke', String(t.stroke)],
    ['--ui-page-max', width.max],
    ['--ui-font-sans', font.sans],
    ['--ui-font-mono', font.mono],
    ['color-scheme', t.mode === 'system' ? 'light dark' : t.mode],
  ];
}

/**
 * The attributes that switch the theme on, for the root element: <html {...themeAttributes(theme)}>.
 * In plain HTML: <html data-ui-style="simple">. Without it a tool is Simple.
 */
export function themeAttributes(input: unknown): { 'data-ui-style': ThemeStyleName } {
  return { 'data-ui-style': normalizeTheme(input).style };
}

/** The theme as one CSS rule, for a <style> tag. */
export function themeCss(input: unknown): string {
  return `:root{${themeVars(input).map(([k, v]) => `${k}:${v}`).join(';')}}`;
}
