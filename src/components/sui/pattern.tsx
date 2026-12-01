'use client';
import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import { cn } from './cn';
import { watchPattern, type PatternOptions } from './pattern-core';

export type PatternProps = ComponentProps<'div'> & PatternOptions;

/**
 * A painted picture for places where the tool has no image: a card cover, a banner,
 * an empty state. Give it a size (a height, an aspect ratio, or content inside).
 * The same `seed` always paints the same picture, in the owner's colours.
 *
 * Do not put text straight on it: put text in a card, a chip or a badge on top.
 */
export function Pattern({ seed, palette, look, className, ...props }: PatternProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return watchPattern(ref.current, { seed, palette, look });
  }, [seed, palette, look]);
  return <div ref={ref} className={cn('ui-pattern', className)} {...props} />;
}

export type PictureProps = PatternProps & {
  /** Its shape, as width / height: `"4 / 3"` (default), `"16 / 9"`, `"1"`. */
  ratio?: string;
};

/**
 * A picture that stands on its own, with the kit's corners: in a section of a page, in a carousel, beside text. Without
 * it the only rounded picture was a card's cover, which put a card round every picture. Pass children (an <img>) to
 * show a real image; `ratio` is its shape (4 / 3 by default).
 */
export function Picture({ ratio, className, style, ...props }: PictureProps) {
  return <Pattern className={cn('ui-picture', className)} style={ratio ? { ['--ratio' as string]: ratio, ...style } : style} {...props} />;
}

/** A painted picture at the top of a <Card>. Pass children (an <img>) to show a real image instead. */
export function CardCover({ className, ...props }: PatternProps) {
  return <Pattern className={cn('ui-card-cover', className)} {...props} />;
}

export type PatternAvatarProps = Omit<ComponentProps<'span'>, 'children'> & { name: string; size?: 'sm' | 'md' | 'lg' };

/** A person or a thing without a photo: a small painted circle, always the same for the same name */
export function PatternAvatar({ name, size = 'md', className, ...props }: PatternAvatarProps) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return watchPattern(ref.current, { seed: name, palette: 'auto', look: 0 });
  }, [name]);
  return <span ref={ref} role="img" aria-label={name} className={cn('ui-avatar ui-pattern', size !== 'md' && `ui-avatar--${size}`, className)} {...props} />;
}

export type CoverProps = Omit<ComponentProps<'section'>, 'children'> & {
  /** Paints the picture from this word when there is no `image`. */
  seed?: string;
  /** A real picture (an <img> or <video>) to fill the band; it wins over the painted one. */
  image?: ReactNode;
  /** Run the full width of the window (on by default), or stay a rounded block in the page column. */
  bleed?: boolean;
  /** Height: `md` (about half the window), `lg` (most of it, the default), `full` (all of it). */
  size?: 'md' | 'lg' | 'full';
  /** Where the panel sits: low at the start of the column (default), or in the middle. */
  align?: 'start' | 'center';
  /** What is said over the picture: a title, a line, a button or a small form. It sits on a solid panel. */
  children: ReactNode;
};

/**
 * A picture filling a band, the whole width of the window, with a solid panel over it that holds the words: the top
 * of a hotel's or a restaurant's page. Text never sits straight on the picture, so it reads on any image.
 */
export function Cover({ seed, image, bleed = true, size = 'lg', align = 'start', className, children, ...props }: CoverProps) {
  return (
    <section className={cn('ui-cover', bleed && 'ui-bleed', size !== 'lg' && `ui-cover--${size}`, align === 'center' && 'ui-cover--center', className)} {...props}>
      <div className="ui-cover-media" aria-hidden={image ? undefined : true}>
        {image ?? <Pattern seed={seed ?? 'cover'} />}
      </div>
      <div className={cn('ui-cover-inner', bleed && 'ui-container')}>
        <div className="ui-cover-panel">{children}</div>
      </div>
    </section>
  );
}
