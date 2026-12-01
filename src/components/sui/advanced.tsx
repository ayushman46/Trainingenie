'use client';
import { createContext, useContext, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import {
  ColorPicker as ColorRoot,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from '@ui-sdk/react/color-picker';
import {
  ImageCropper as CropRoot,
  ImageCropperFlip,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom,
} from '@ui-sdk/react/image-cropper';
import { Resizable, ResizableHandle as Handle, ResizablePanel as Panel } from '@ui-sdk/react/resizable';
import { Tree as TreeRoot, TreeGroup, TreeItem, TreeItemCheckbox, TreeItemIndicator, TreeItemLabel } from '@ui-sdk/react/tree';
import { cn } from './cn';
import { useMessages, useUILocale } from './messages';

type Cls<P> = Omit<P, 'className'> & { className?: string };

/* ── Tree ──────────────────────────────────────────────────────────── */

export type TreeNode = { id: string; label: ReactNode; children?: TreeNode[] };

export type TreeProps = {
  /** The rows at the top level: each an `id`, a `label` and, for a branch, its `children`. */
  items: TreeNode[];
  /** The chosen row's id. Pass it, with `onValueChange`, to control it. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** The branches open at first. */
  defaultExpanded?: string[];
  /** A checkbox on every row. Ticking a branch ticks everything in it. */
  checkable?: boolean;
  /** The ticked rows: the ticked leaves, unless `checkStrategy` says otherwise. */
  checked?: string[];
  defaultChecked?: string[];
  onCheckedChange?: (checked: string[]) => void;
  /** What `checked` lists: "leaf" (ticked leaves), "trunk" (the outermost fully ticked rows), "branch" (every fully ticked row) or "independent" (each row by itself). */
  checkStrategy?: 'leaf' | 'trunk' | 'branch' | 'independent';
  className?: string;
  /** What the tree holds: "Files", "Categories". */
  'aria-label': string;
};

const chevron = (
  <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

function rows(nodes: TreeNode[], checkable?: boolean): ReactNode {
  return nodes.map((node) => (
    <TreeItem key={node.id} value={node.id} className="ui-tree-item">
      <TreeItemLabel className="ui-tree-row">
        <span className="ui-tree-indicator">{node.children?.length ? <TreeItemIndicator>{chevron}</TreeItemIndicator> : null}</span>
        {checkable ? <TreeItemCheckbox className="ui-checkbox" /> : null}
        <span className="ui-truncate">{node.label}</span>
      </TreeItemLabel>
      {node.children?.length ? <TreeGroup className="ui-tree-group">{rows(node.children, checkable)}</TreeGroup> : null}
    </TreeItem>
  ));
}

/** Things inside things: folders and files, categories and sub-categories. Arrows move, Right opens a branch, Left closes it. */
export function Tree({ items, value, defaultValue, onValueChange, defaultExpanded, checkable, checked, defaultChecked, onCheckedChange, checkStrategy, className, ...aria }: TreeProps) {
  return (
    <TreeRoot
      value={value}
      defaultValue={defaultValue}
      defaultExpanded={defaultExpanded}
      checkable={checkable}
      checked={checked}
      defaultChecked={defaultChecked}
      checkStrategy={checkStrategy}
      onCheckedChange={(next) => onCheckedChange?.(next as string[])}
      onValueChange={(next) => onValueChange?.(typeof next === 'string' ? next : null)}
      className={cn('ui-tree', className)}
      {...aria}
    >
      {rows(items, checkable)}
    </TreeRoot>
  );
}

/* ── Colour picker ─────────────────────────────────────────────────── */

export type ColorPickerProps = {
  /** A CSS colour: "#0ea5e9". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Sent with the form under this name. */
  name?: string;
  /** Ready-made colours to pick from, under the field. */
  swatches?: string[];
  /** A button that picks a colour from anywhere on the screen, in browsers that can. */
  eyeDropper?: boolean;
  className?: string;
  'aria-label'?: string;
};

/** Pick any colour: drag in the square, move the hue, or type a value. For the tool's own theme, use <ThemeEditor>. */
export function ColorPicker({ swatches, eyeDropper, onValueChange, className, 'aria-label': label, ...props }: ColorPickerProps) {
  const m = useMessages();
  label = label ?? m.colour;
  return (
    <ColorRoot aria-label={label} onValueChange={(next) => onValueChange?.(next)} className={cn('ui-color', className)} {...props}>
      <ColorPickerArea className="ui-color-area">
        <ColorPickerAreaThumb className="ui-color-thumb" />
      </ColorPickerArea>
      <ColorPickerSlider channel="hue" className="ui-color-slider">
        <ColorPickerSliderThumb className="ui-color-thumb" />
      </ColorPickerSlider>
      <div className="ui-input-group ui-color-value">
        <ColorPickerSwatch className="ui-color-swatch" />
        <ColorPickerInput aria-label={m.colourValue(label)} className="ui-mono" />
        {eyeDropper ? (
          <ColorPickerEyeDropper className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" aria-label={m.pickFromScreen}>
            <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m2 22 1-1h3l9-9" />
              <path d="M3 21v-3l9-9" />
              <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" />
            </svg>
          </ColorPickerEyeDropper>
        ) : null}
      </div>
      {swatches?.length ? (
        <ColorPickerSwatches className="ui-color-swatches" aria-label={m.readyColours}>
          {swatches.map((colour) => (
            <ColorPickerSwatchItem key={colour} value={colour} className="ui-color-swatch" />
          ))}
        </ColorPickerSwatches>
      ) : null}
    </ColorRoot>
  );
}

/* ── Image cropper ─────────────────────────────────────────────────── */

export type ImageCropperProps = {
  /** The picture: a URL, or an object URL of a file the person chose. */
  src: string;
  /** What the picture shows, for screen readers. */
  alt: string;
  /** Width over height to keep: 1 for a square, 16 / 9. Left out, any shape. */
  aspectRatio?: number;
  /** `circle` for a profile picture. */
  shape?: 'rectangle' | 'circle';
  /** Runs when the person lets go, with the crop in the picture's own pixels. */
  onCropCommit?: (crop: { x: number; y: number; width: number; height: number }) => void;
  className?: string;
  'aria-label'?: string;
};

/** Choose the part of a picture to keep: drag the frame, pull its corners, zoom, turn, mirror */
export function ImageCropper({ src, alt, aspectRatio, shape, onCropCommit, className, 'aria-label': label }: ImageCropperProps) {
  const m = useMessages();
  label = label ?? m.cropPicture;
  return (
    <CropRoot aria-label={label} src={src} aspectRatio={aspectRatio} shape={shape} onCropCommit={(crop) => onCropCommit?.(crop)} className={cn('ui-cropper', className)}>
      <ImageCropperViewport className="ui-cropper-viewport">
        <ImageCropperImage alt={alt} />
        <ImageCropperSelection className="ui-cropper-selection">
          <ImageCropperGrid className="ui-cropper-grid" />
        </ImageCropperSelection>
        {/* Beside the frame, not inside it (UI SDK places each on its corner): inside, screen readers could not reach them. */}
        {(['nw', 'ne', 'se', 'sw'] as const).map((corner) => (
          <ImageCropperHandle key={corner} position={corner} className={`ui-cropper-handle ui-cropper-handle--${corner}`} />
        ))}
      </ImageCropperViewport>
      <div className="ui-row ui-row--nowrap ui-cropper-tools">
        <ImageCropperZoom aria-label={m.zoom} className="ui-range ui-grow" />
        <ImageCropperRotate className="ui-btn ui-btn--sm ui-btn--icon" aria-label={m.turnQuarter}>
          <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
        </ImageCropperRotate>
        <ImageCropperFlip className="ui-btn ui-btn--sm ui-btn--icon" aria-label={m.mirror}>
          <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h3" />
            <path d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" />
            <path d="M12 20v2" />
            <path d="M12 14v2" />
            <path d="M12 8v2" />
            <path d="M12 2v2" />
          </svg>
        </ImageCropperFlip>
      </div>
    </CropRoot>
  );
}

/* ── Resizable panels ──────────────────────────────────────────────── */

/* Below this width panels side by side leave each a column too narrow to read, so they stack. */
const STACK_BELOW = 560;
const Stacked = createContext(false);

/**
 * Panels side by side (or stacked, with `orientation="vertical"`) that the person resizes. Give it a height. Put a
 * <ResizableHandle> between <ResizablePanel>s. Where it is narrower than a phone held upright, side-by-side panels
 * stack at their own height and the handle becomes a plain line: dragging two columns of a phone apart helps no one.
 */
export function ResizablePanels({ className, orientation, ...props }: Cls<ComponentProps<typeof Resizable>>) {
  const ref = useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || orientation === 'vertical' || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([entry]) => setStacked(entry.contentRect.width < STACK_BELOW));
    watch.observe(el);
    return () => watch.disconnect();
  }, [orientation]);
  return (
    <Stacked.Provider value={stacked}>
      <div ref={ref} className="ui-resizable-frame">
        <Resizable className={cn('ui-resizable', className)} orientation={orientation} data-stacked={stacked || undefined} {...props} />
      </div>
    </Stacked.Provider>
  );
}

/** One panel in ResizablePanels; `defaultSize` sets how large it starts and `minSize` how small it can go */
export function ResizablePanel({ className, ...props }: Cls<ComponentProps<typeof Panel>>) {
  return <Panel className={cn('ui-resizable-panel', className)} {...props} />;
}

/** The bar between two panels. Name it: `aria-label="Resize the list"`. */
export function ResizableHandle({ className, ...props }: Cls<ComponentProps<typeof Handle>>) {
  const stacked = useContext(Stacked);
  if (stacked) return <div className={cn('ui-resizable-handle', className)} data-orientation="vertical" aria-hidden="true" />;
  return <Handle className={cn('ui-resizable-handle', className)} {...props} />;
}
