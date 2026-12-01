'use client';
import {
  Slider as Root,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from '@ui-sdk/react/slider';
import { cn } from './cn';
import { useFieldLink } from './field-link';

export type SliderProps = {
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Sent with the form under this name. */
  name?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
};

/** A slider for one number. Give it an `aria-label`, or put it in a <Field> with a label. */
export function Slider({ min = 0, max = 100, value, defaultValue, onValueChange, className, id, 'aria-label': label, ...props }: SliderProps) {
  const thumb = useFieldLink({ id, 'aria-label': label });
  return (
    <Root
      min={min}
      max={max}
      value={value}
      defaultValue={defaultValue ?? (value === undefined ? min : undefined)}
      onValueChange={(next) => {
        if (typeof next === 'number') onValueChange?.(next);
      }}
      className={cn('ui-slider', className)}
      {...props}
    >
      <SliderControl className="ui-slider-control">
        <SliderTrack className="ui-slider-track">
          <SliderIndicator className="ui-slider-fill" />
          <SliderThumb {...thumb} className="ui-slider-thumb" />
        </SliderTrack>
      </SliderControl>
    </Root>
  );
}

export type RangeSliderProps = {
  min?: number;
  max?: number;
  step?: number;
  /** The two ends, lowest first: `[20, 80]`. */
  value?: [number, number];
  defaultValue?: [number, number];
  onValueChange?: (value: [number, number]) => void;
  /** The least distance between the two ends, in steps. */
  minStepsBetweenValues?: number;
  /** How the value reads: `{ style: 'currency', currency: 'EUR' }`. */
  format?: Intl.NumberFormatOptions;
  /** Shows the two values as text above the track. */
  showValue?: boolean;
  /** Sent with the form under this name. */
  name?: string;
  disabled?: boolean;
  className?: string;
  /** What each end is called: `['Lowest price', 'Highest price']`. */
  labels?: [string, string];
};

/** A slider with two ends, for a range: a price from–to, opening hours. The ends stay in order. */
export function RangeSlider({ min = 0, max = 100, value, defaultValue, onValueChange, showValue, labels = ['From', 'To'], className, ...props }: RangeSliderProps) {
  return (
    <Root
      min={min}
      max={max}
      value={value}
      defaultValue={defaultValue ?? (value === undefined ? [min, max] : undefined)}
      onValueChange={(next) => {
        if (Array.isArray(next)) onValueChange?.([next[0], next[1]]);
      }}
      className={cn('ui-slider', className)}
      {...props}
    >
      {showValue ? <SliderValue className="ui-slider-value" /> : null}
      <SliderControl className="ui-slider-control">
        <SliderTrack className="ui-slider-track">
          <SliderIndicator className="ui-slider-fill" />
          <SliderThumb index={0} aria-label={labels[0]} className="ui-slider-thumb" />
          <SliderThumb index={1} aria-label={labels[1]} className="ui-slider-thumb" />
        </SliderTrack>
      </SliderControl>
    </Root>
  );
}
