/**
 * Supply UI patterns: a painted wash for places where a tool needs a picture
 * (a card cover, an avatar without a photo, an empty state, a banner).
 *
 * The picture is worked out from a seed (any word) and a palette, so the same
 * seed always paints the same picture. The default palette comes from the
 * theme, so pictures follow the owner's colours.
 *
 * No dependencies; draws with WebGL on one shared canvas. Without WebGL the
 * element keeps its CSS background.
 */

/** House palettes: six paints, then the paper. */
export const PATTERN_PALETTES: string[][] = [
  ['#f95b17', '#dcc5f1', '#b7e4e8', '#4d7cff', '#080808', '#7c3828', '#fff0d7'],
  ['#75a1ee', '#fde575', '#f890c5', '#733d20', '#b8cde9', '#452a35', '#f5f1de'],
  ['#191919', '#ff9aff', '#b7b7b7', '#dfd5e2', '#6e486f', '#d5ed91', '#f7f7f7'],
  ['#d7afc7', '#cfb12f', '#f05808', '#e44c81', '#b46309', '#35251e', '#f3f3e6'],
  ['#b4a384', '#dbfe53', '#bc94ff', '#f2f1ef', '#302837', '#6b7350', '#f7f2ea'],
  ['#cfa51f', '#ed6732', '#806b28', '#d8b5f7', '#863c57', '#3e0202', '#ffebd0'],
  ['#3e0d25', '#3b2d79', '#6461ff', '#a49aff', '#a75578', '#211b32', '#e8dff2'],
  ['#ff3b28', '#2868ff', '#8a6bff', '#e4d9cd', '#292823', '#050505', '#f3efe8'],
  ['#5676ff', '#cddd47', '#b95c2f', '#638d4d', '#ff6b44', '#ee73de', '#9fcff4'],
  ['#ad93fe', '#e7a6cb', '#d7e970', '#00b558', '#f82e14', '#537ada', '#f4eee9'],
  ['#cdc3be', '#cdff5a', '#d7a5ff', '#41282d', '#929873', '#7a536a', '#f5eee5'],
];

type Look = Record<'zoom' | 'cover' | 'stretch' | 'angle' | 'veins' | 'warp' | 'warpScale' | 'smear' | 'soft' | 'bleed' | 'pool' | 'blend' | 'detail' | 'spray' | 'grain', number>;

/** The two house looks: soft pools of paint, and fine veins. */
export const PATTERN_LOOKS: Look[] = [
  { zoom: 1.1, cover: 0.88, stretch: 0.5, angle: 0, veins: 0.15, warp: 1.2, warpScale: 0.9, smear: 0, soft: 0.14, bleed: 0, pool: 0.15, blend: 0.1, detail: 0.15, spray: 0.55, grain: 0.45 },
  { zoom: 1.4, cover: 0.45, stretch: 0, angle: 40, veins: 1, warp: 0.9, warpScale: 1.4, smear: 0, soft: 0.12, bleed: 0.2, pool: 0.3, blend: 0.5, detail: 0.4, spray: 0.2, grain: 0.3 },
];

export type PatternOptions = {
  /** Any word or number: the tool's name, a record's id. The same seed paints the same picture. */
  seed: string | number;
  /**
   * `theme` (default) uses the owner's colours, `auto` picks a house palette from the seed, a number picks one (0–10).
   * A list of hex colours is your own palette: up to six paints, then the paper (`['#f95b17', …, '#fff0d7']`).
   */
  palette?: 'theme' | 'auto' | number | string[];
  /** 0: soft pools, 1: fine veins. Left out, the seed picks. */
  look?: number;
};

type Rgb = [number, number, number];

const FRAG = [
  'precision highp float;',
  'uniform vec2 uRes,uOff; uniform float uGseed,uDark; uniform vec3 uCol[6]; uniform vec3 uPaper; uniform int uN;',
  'uniform float uZoom,uStretch,uAngle,uWarp,uWarpScale,uSmear,uSoft,uCover,uBleed,uPool,uBlend,uVeins,uDetail,uSpray,uGrain;',
  'float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
  'float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
  '  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
  'float fbm(vec2 p){float a=.5,s=0.,t=0.,g=mix(.2,.6,uDetail);',
  '  for(int i=0;i<5;i++){s+=a*vnoise(p);t+=a;p=p*2.03+vec2(17.1,9.2);a*=g;}return s/t;}',
  'void main(){',
  '  float px=uRes.y/900.;',
  '  vec2 fc=gl_FragCoord.xy/px;',
  '  vec2 uv=gl_FragCoord.xy/uRes;',
  '  vec2 p=(uv-.5)*vec2(uRes.x/uRes.y,1.);',
  '  float ca=cos(uAngle),sa=sin(uAngle);',
  '  p=vec2(ca*p.x-sa*p.y,sa*p.x+ca*p.y);',
  '  vec2 q=p*uZoom; q.x*=uStretch;',
  '  float fx=p.x*15.;',
  '  float st=vnoise(vec2(fx,3.7)+uOff)*.65+vnoise(vec2(fx*3.7,9.1)+uOff)*.35;',
  '  q.y+=uSmear*(st-.5)*2.5;',
  '  vec2 w=vec2(fbm(q*uWarpScale+uOff+vec2(3.1,7.7)),fbm(q*uWarpScale+uOff+vec2(21.4,1.3)))-.5;',
  '  q+=uWarp*2.*w;',
  '  vec2 w2=vec2(fbm(q*uWarpScale*1.9+uOff+vec2(8.2,2.8)),fbm(q*uWarpScale*1.9+uOff+vec2(1.9,14.6)))-.5;',
  '  q+=uWarp*w2;',
  '  q+=uBleed*.1*(vec2(vnoise(q*13.+uOff),vnoise(q*13.+uOff+vec2(5.3,1.7)))-.5);',
  '  float g=hash(floor(fc)+uGseed);',
  '  float thr=mix(.86,.44,uCover);',
  '  float soft=mix(.004,.22,uSoft*uSoft);',
  '  vec3 col=uPaper;',
  '  for(int i=0;i<6;i++){',
  '    if(i>=uN)break;',
  '    float fi=float(i);',
  '    vec2 o=uOff+vec2(fi*13.7,fi*7.3+2.);',
  '    float n=fbm(q+o);',
  '    n=mix(n,clamp(1.-abs(n-.5)*4.,0.,1.)*.5+.25,uVeins);',
  '    n+=(g-.5)*uSpray*.14;',
  '    float m=smoothstep(thr-soft,thr+soft,n);',
  '    float edge=m*(1.-m)*4.;',
  '    vec3 pig=uCol[i]*(1.-uPool*.4*edge);',
  '    float a=m*mix(1.,.5+.5*fbm(q*1.7+o+4.),uPool);',
  '    vec3 mixed=uDark>.5?1.-(1.-col)*(1.-pig):col*pig;',
  '    col=mix(col,mix(pig,mixed,uBlend),a);',
  '  }',
  '  col*=1.-uGrain*.1*vnoise(fc*.7+uGseed);',
  '  col+=(hash(floor(fc)+vec2(71.3,113.9)+uGseed*3.)-.5)*uGrain*.3;',
  '  gl_FragColor=vec4(clamp(col,0.,1.),1.);',
  '}',
].join('\n');

const UNIFORMS = ['uRes', 'uOff', 'uGseed', 'uDark', 'uCol[0]', 'uPaper', 'uN', 'uZoom', 'uStretch', 'uAngle', 'uWarp', 'uWarpScale', 'uSmear', 'uSoft', 'uCover', 'uBleed', 'uPool', 'uBlend', 'uVeins', 'uDetail', 'uSpray', 'uGrain'];
const FLOATS = ['warp', 'warpScale', 'smear', 'soft', 'cover', 'bleed', 'pool', 'blend', 'veins', 'detail', 'spray', 'grain'] as const;

function rng(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A word as a number (FNV-1a), so any seed works. */
export function patternSeed(seed: string | number): number {
  const text = String(seed);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) % 2147483000;
}

function hexRgb(hex: string): Rgb {
  return [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
}

/** OKLCH to sRGB (0–1), with the strength lowered until the colour fits the screen. */
function oklchRgb(l: number, c: number, h: number): Rgb {
  const linear = (cc: number): Rgb => {
    const a = cc * Math.cos((h * Math.PI) / 180);
    const b = cc * Math.sin((h * Math.PI) / 180);
    const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
  };
  const fits = (rgb: Rgb) => rgb.every((v) => v >= -0.0001 && v <= 1.0001);
  let rgb = linear(c);
  if (!fits(rgb)) {
    let lo = 0;
    let hi = c;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (fits(linear(mid))) lo = mid;
      else hi = mid;
    }
    rgb = linear(lo);
  }
  return rgb.map((v) => {
    const x = Math.min(1, Math.max(0, v));
    return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  }) as Rgb;
}

/** Six paints and a paper from the theme's knobs on <html>, in light or dark. */
export function themePalette(root: Element = document.documentElement): Rgb[] {
  const style = getComputedStyle(root);
  const num = (name: string, fallback: number) => {
    const v = parseFloat(style.getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  };
  const hue = num('--ui-hue', 122);
  const chroma = num('--ui-chroma', 0.2);
  // The brand colour as it was picked.
  const lightness = num('--ui-brand-l', 0.881);
  const scheme = style.colorScheme || '';
  const dark = scheme.includes('dark') && (!scheme.includes('light') || matchMedia('(prefers-color-scheme: dark)').matches);
  return [
    oklchRgb(lightness, chroma, hue),
    oklchRgb(0.9, chroma * 0.45, hue + 35),
    oklchRgb(0.84, Math.max(chroma * 0.55, 0.05), hue - 70),
    oklchRgb(0.72, Math.max(chroma * 0.8, 0.08), hue + 170),
    oklchRgb(0.5, Math.max(chroma * 0.7, 0.06), hue - 25),
    oklchRgb(dark ? 0.9 : 0.2, 0.02, hue),
    dark ? oklchRgb(0.22, 0.015, hue) : oklchRgb(0.965, 0.012, hue),
  ];
}

type Painter = (colors: Rgb[], look: Look, count: number, seed: number, w: number, h: number) => void;

function makePainter(canvas: HTMLCanvasElement): Painter | null {
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
  if (!gl) return null;
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = shader(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, 'a');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U: Record<string, WebGLUniformLocation | null> = {};
  for (const name of UNIFORMS) U[name] = gl.getUniformLocation(program, name);

  return (colors, look, count, seed, w, h) => {
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    gl.viewport(0, 0, w, h);
    const r = rng((seed | 0) * 7919 + 17);
    const paper = colors[6];
    gl.uniform2f(U.uRes, w, h);
    gl.uniform2f(U.uOff, r() * 90, r() * 90);
    gl.uniform1f(U.uGseed, r() * 50);
    gl.uniform1f(U.uDark, paper[0] * 0.3 + paper[1] * 0.59 + paper[2] * 0.11 < 0.35 ? 1 : 0);
    gl.uniform3fv(U['uCol[0]'], new Float32Array(colors.slice(0, 6).flat()));
    gl.uniform3fv(U.uPaper, new Float32Array(paper));
    gl.uniform1i(U.uN, count - 1);
    gl.uniform1f(U.uZoom, look.zoom);
    gl.uniform1f(U.uStretch, Math.pow(5, look.stretch));
    gl.uniform1f(U.uAngle, (look.angle * Math.PI) / 180);
    for (const k of FLOATS) gl.uniform1f(U['u' + k.charAt(0).toUpperCase() + k.slice(1)], look[k]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

let shared: { canvas: HTMLCanvasElement; paint: Painter } | null | undefined;

function painter() {
  if (shared === undefined) {
    const canvas = document.createElement('canvas');
    const paint = makePainter(canvas);
    shared = paint ? { canvas, paint } : null;
  }
  return shared;
}

/**
 * Paints the pattern into `el` (as a <canvas> behind its content), at the element's own size.
 * Returns false when there is nothing to paint on: no WebGL, or the element has no size yet.
 */
export function paintPattern(el: HTMLElement, options: PatternOptions): boolean {
  const p = painter();
  if (!p || !el.clientWidth || !el.clientHeight) return false;
  const seed = patternSeed(options.seed);
  const pick = rng(seed);
  const paletteChoice = options.palette ?? 'theme';
  const own = Array.isArray(paletteChoice) ? paletteChoice.filter((c) => /^#[0-9a-f]{6}$/i.test(c)) : [];
  const base: Rgb[] =
    own.length >= 2
      ? // Your own colours: the last is the paper; the paints repeat until there are six.
        [...Array.from({ length: 6 }, (_, i) => own[i % (own.length - 1)]), own[own.length - 1]].map(hexRgb)
      : paletteChoice === 'theme' || Array.isArray(paletteChoice)
      ? themePalette()
      : PATTERN_PALETTES[(paletteChoice === 'auto' ? Math.floor(pick() * PATTERN_PALETTES.length) : Math.abs(Math.round(paletteChoice))) % PATTERN_PALETTES.length].map(hexRgb);
  // The seed decides the order of the paints, how many are used, and the look.
  // The darkest paint stays last, so it is an accent in some pictures and never the whole picture.
  const paints = base.slice(0, 6);
  const last = paletteChoice === 'theme' ? paints.length - 2 : paints.length - 1;
  for (let i = last; i > 0; i--) {
    const j = Math.floor(pick() * (i + 1));
    [paints[i], paints[j]] = [paints[j], paints[i]];
  }
  const count = 4 + Math.floor(pick() * 4);
  const lookPick = Math.floor(pick() * PATTERN_LOOKS.length);
  const look = PATTERN_LOOKS[(options.look ?? lookPick) % PATTERN_LOOKS.length];

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(el.clientWidth * dpr));
  const h = Math.max(1, Math.round(el.clientHeight * dpr));
  p.paint([...paints, base[6]], look, count, seed, w, h);

  let canvas = el.querySelector<HTMLCanvasElement>(':scope > canvas[data-pattern-canvas]');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.setAttribute('data-pattern-canvas', '');
    canvas.setAttribute('aria-hidden', 'true');
    el.insertBefore(canvas, el.firstChild);
  }
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')?.drawImage(p.canvas, 0, 0);
  return true;
}

const watched = new Map<HTMLElement, PatternOptions>();
let themeWatch: MutationObserver | undefined;
let queued = false;

function repaintAll() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    for (const [el, options] of watched) paintPattern(el, options);
  });
}

/**
 * Paints `el` and keeps it painted: again when its size changes, and when the theme changes.
 * Returns a function that stops watching.
 */
export function watchPattern(el: HTMLElement, options: PatternOptions): () => void {
  watched.set(el, options);
  paintPattern(el, options);
  const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(() => paintPattern(el, options)) : null;
  sizes?.observe(el);
  if (!themeWatch) {
    themeWatch = new MutationObserver(repaintAll);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class', 'data-theme', 'data-ui-primary'] });
    document.head && themeWatch.observe(document.head, { childList: true, subtree: true, characterData: true });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', repaintAll);
  }
  return () => {
    sizes?.disconnect();
    watched.delete(el);
  };
}
