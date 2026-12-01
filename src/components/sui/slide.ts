'use client';
import { useLayoutEffect, useRef } from 'react';

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Px from a CSS length like "12px", or 0. */
const px = (value: string) => Number.parseFloat(value) || 0;

/** The kit's movement time (--ui-dur) in ms, as the page resolves it: 0 when motion is turned off. */
const motionTime = (root: HTMLElement) => {
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;transition-duration:var(--ui-dur)';
  root.appendChild(probe);
  const ms = Number.parseFloat(getComputedStyle(probe).transitionDuration) * 1000 || 0;
  probe.remove();
  return ms;
};

/** How far a slide still running moves the element now (its `translate`), so a new slide starts from where it is seen. */
const sliding = (el: HTMLElement) => {
  const t = getComputedStyle(el).translate;
  if (!t || t === 'none') return { x: 0, y: 0 };
  const [x = '0', y = '0'] = t.split(' ');
  return { x: px(x), y: px(y) };
};

/**
 * Motion between orders, for any list or board the kit renders from state (Sortable, Board): when the order changes,
 * every item that moved slides from where it was to its new place instead of jumping, also from one column to another,
 * and an item being dragged that carries `--drag-x` / `--drag-y` stays under the pointer in the same frame.
 *
 * Render the returned ref on a hidden element that is a direct child of the list's root; give each item
 * `data-slide-id`. `key` changes whenever the order does. Places are measured from the items' centres relative to the
 * root, so a lifted (scaled) item measures right. The time is the kit's movement time (--ui-dur; 0 when motion is
 * turned off).
 */
export function useSlide(key: string) {
  const marker = useRef<HTMLSpanElement>(null);
  const places = useRef(new Map<string, { x: number; y: number }>());

  useLayoutEffect(() => {
    const root = marker.current?.parentElement;
    if (!root) return;
    const still = reducedMotion();
    const origin = root.getBoundingClientRect();
    let duration = -1; // Read once, and only when something moves.
    const next = new Map<string, { x: number; y: number }>();
    for (const el of root.querySelectorAll<HTMLElement>('[data-slide-id]')) {
      const id = el.dataset.slideId as string;
      const seen = el.getBoundingClientRect();
      const now = sliding(el);
      const dragged = el.style.getPropertyValue('--drag-x') !== '' || el.style.getPropertyValue('--drag-y') !== '';
      const drag = dragged ? { x: px(el.style.getPropertyValue('--drag-x')), y: px(el.style.getPropertyValue('--drag-y')) } : { x: 0, y: 0 };
      // Where it is laid out, without a slide or a drag moving it.
      const place = {
        x: seen.left + seen.width / 2 - now.x - drag.x - origin.left,
        y: seen.top + seen.height / 2 - now.y - drag.y - origin.top,
      };
      next.set(id, place);
      const before = places.current.get(id);
      if (!before) continue;
      const dx = Math.round(before.x - place.x);
      const dy = Math.round(before.y - place.y);
      if (!dx && !dy) continue;
      if (dragged) {
        // It moved in the list while dragged: shift it back by the same amount, so it stays under the pointer.
        el.style.setProperty('--drag-x', `${drag.x + dx}px`);
        el.style.setProperty('--drag-y', `${drag.y + dy}px`);
        continue;
      }
      if (still || typeof el.animate !== 'function') continue;
      if (duration < 0) duration = motionTime(root);
      if (!duration) continue;
      el.getAnimations().forEach((animation) => {
        if (animation.id === 'ui-slide') animation.cancel();
      });
      const slide = el.animate([{ translate: `${dx + now.x}px ${dy + now.y}px` }, { translate: '0 0' }], { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      slide.id = 'ui-slide';
    }
    places.current = next;
  }, [key]);

  return marker;
}
