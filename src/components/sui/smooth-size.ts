'use client';
/*
 * Boxes grow and shrink smoothly. When what is in a card or a dialog changes (an answer appears, a row is added, a
 * step is shorter), the box does not jump to its new height: it moves there in the kit's movement time (--ui-dur), as
 * everything else in the kit does. One watcher for the whole page, started by <Toaster /> (which every tool mounts
 * once), so no component has to ask for it. Boxes inside a box that already moves are left to it, so nothing moves twice.
 *
 * How: the box's height is watched. When it changes, the box is held at its old height for a frame and then moved to
 * the new one; when the move is over it goes back to its natural height, and if its content changed meanwhile, it
 * moves again from there. Turned off with the visitor's reduced-motion setting and where the kit's motion is off.
 */

/** What moves: the kit's boxes. A tool's own box joins with `data-ui-smooth`. */
export const SMOOTH_BOXES = '.ui-card, .ui-dialog, [data-ui-smooth]';

type State = { last: number; moving: boolean; stop?: () => void };

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The kit's movement time in ms, as the box resolves --ui-dur (a calc() of the motion setting; 0 when motion is off). */
function duration(el: HTMLElement): number {
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;transition-duration:var(--ui-dur)';
  el.appendChild(probe);
  const ms = Number.parseFloat(getComputedStyle(probe).transitionDuration) * 1000 || 0;
  probe.remove();
  return ms;
}

/**
 * A box taller than what is in it is being stretched by its row (two cards side by side share one height). It follows
 * its neighbour, which moves by itself, and must never be held at a height: two held neighbours would keep each other
 * tall for good (a card left with empty room after its answer closed).
 */
function stretched(el: HTMLElement): boolean {
  const kids = [...el.children].filter((k) => {
    const cs = getComputedStyle(k);
    return cs.display !== 'none' && !/absolute|fixed/.test(cs.position);
  });
  if (!kids.length) return false;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const bottom = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom + (Number.parseFloat(getComputedStyle(k).marginBottom) || 0)));
  const need = bottom - r.top + (Number.parseFloat(cs.paddingBottom) || 0) + (Number.parseFloat(cs.borderBottomWidth) || 0);
  return r.height - need > 1;
}

/** Something inside the box already moves its own height (an accordion or a collapsible opening): the box just follows it. */
function contentMoves(el: HTMLElement): boolean {
  if (typeof el.getAnimations !== 'function') return false;
  return el.getAnimations({ subtree: true }).some((a) => {
    const target = (a.effect as KeyframeEffect | null)?.target;
    const prop = (a as CSSTransition).transitionProperty;
    return target !== el && a.playState === 'running' && /^(height|max-height|block-size|grid-template-rows)$/.test(prop ?? '');
  });
}

export function startSmoothSizes(root: Document | HTMLElement = document): () => void {
  if (typeof ResizeObserver === 'undefined' || typeof MutationObserver === 'undefined') return () => {};
  const states = new WeakMap<HTMLElement, State>();
  const watched = new Set<HTMLElement>();

  const move = (el: HTMLElement, from: number, to: number) => {
    const state = states.get(el);
    const ms = duration(el);
    if (!state || !ms || reduced() || Math.abs(to - from) < 1) {
      if (state) state.last = to;
      return;
    }
    state.moving = true;
    const before = { height: el.style.height, overflow: el.style.overflow, transition: el.style.transition };
    el.style.height = `${from}px`;
    el.style.overflow = 'clip';
    el.style.setProperty('overflow-clip-margin', '0.5rem');
    void el.offsetHeight;
    const transitions = getComputedStyle(el).transition;
    el.style.transition = [transitions && transitions !== 'all 0s ease 0s' ? transitions : '', `height ${ms}ms var(--ui-ease-out)`].filter(Boolean).join(', ');
    el.style.height = `${to}px`;
    // Lets the box go at once, mid-move: its natural height, nothing held.
    const release = () => {
      clearTimeout(timer);
      el.removeEventListener('transitionend', onEnd);
      el.style.height = before.height;
      el.style.overflow = before.overflow;
      el.style.transition = before.transition;
      el.style.removeProperty('overflow-clip-margin');
      state.stop = undefined;
    };
    state.stop = () => {
      release();
      state.moving = false;
    };
    const done = () => {
      release();
      state.last = to;
      // Its content may have changed while it moved: go on from where it is.
      const now = el.getBoundingClientRect().height;
      state.moving = false;
      if (Math.abs(now - to) < 1) return;
      if (stretched(el) || contentMoves(el)) state.last = now;
      else move(el, to, now);
    };
    const onEnd = (e: TransitionEvent) => {
      if (e.target === el && e.propertyName === 'height') done();
    };
    el.addEventListener('transitionend', onEnd);
    const timer = setTimeout(done, ms + 80);
  };

  const sizes = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const el = entry.target as HTMLElement;
      const state = states.get(el);
      if (!state || state.moving) continue;
      const now = el.getBoundingClientRect().height;
      if (Math.abs(now - state.last) < 1) continue;
      // A box that is not on screen, or that a person is resizing with the window, just takes its new height.
      const r = el.getBoundingClientRect();
      // A box stretched by its row, or whose content moves its own height, follows without a move of its own.
      if (r.bottom < 0 || r.top > innerHeight || stretched(el) || contentMoves(el)) {
        state.last = now;
        continue;
      }
      move(el, state.last, now);
    }
  });

  const watch = (el: HTMLElement) => {
    if (watched.has(el) || el.parentElement?.closest(SMOOTH_BOXES)) return;
    watched.add(el);
    states.set(el, { last: el.getBoundingClientRect().height, moving: false });
    sizes.observe(el);
  };
  const scan = (node: ParentNode) => {
    if (node instanceof HTMLElement && node.matches(SMOOTH_BOXES)) watch(node);
    node.querySelectorAll<HTMLElement>(SMOOTH_BOXES).forEach(watch);
  };

  /*
   * Some changes of height are not new content: the window being resized, the look changing (size, corners, font,
   * light or dark on <html>), the theme's fonts arriving. Every box changes at once then, and if each moved on its own
   * they would push and pull each other (cards in a row bouncing). So they all take their new height at once: any move
   * under way stops, and nothing moves until the page has been still for a moment.
   */
  let holding = 0;
  const hold = () => {
    clearTimeout(holding);
    watched.forEach((el) => {
      const s = states.get(el);
      if (!s) return;
      s.stop?.();
      s.moving = true;
    });
    holding = window.setTimeout(() => {
      watched.forEach((el) => {
        const s = states.get(el);
        if (s) {
          s.moving = false;
          s.last = el.getBoundingClientRect().height;
        }
      });
    }, 250);
  };
  window.addEventListener('resize', hold);
  const look = new MutationObserver(hold);
  look.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class', 'data-theme', 'data-ui-style', 'data-color-scheme'] });
  const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
  fonts?.addEventListener?.('loadingdone', hold);

  const added = new MutationObserver((records) => {
    for (const record of records) record.addedNodes.forEach((n) => n instanceof HTMLElement && scan(n));
  });
  const base = root instanceof Document ? root.body : root;
  scan(base);
  added.observe(base, { childList: true, subtree: true });

  return () => {
    sizes.disconnect();
    added.disconnect();
    window.removeEventListener('resize', hold);
    look.disconnect();
    fonts?.removeEventListener?.('loadingdone', hold);
    clearTimeout(holding);
  };
}
