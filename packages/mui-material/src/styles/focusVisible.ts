import type * as React from 'react';
import deepmerge from '@mui/utils/deepmerge';
import type { FocusVisibleOptions } from './createThemeNoVars';

const focusVisibleShadowVar = '--_focusVisible-shadow';

const defaultOutlineOffset = 2;

// Used by the colored-background surfaces (AppBar, Alert, SnackbarContent) to make the focus visible appear through box-shadow
export function applyChildrenFocusVisible(color: string) {
  return {
    [focusVisibleShadowVar]: color,
  };
}

export type FocusVisibleInput = boolean | FocusVisibleOptions | null | undefined;

interface FocusVisibleTheme {
  focusVisible?: React.CSSProperties | false | undefined;
  unstable_focusVisibleInsetOverrides?: React.CSSProperties | undefined;
}

/**
 * Holds, on a ring resolved with the default `outlineColor`, that color. When the ring is passed
 * back to `createTheme()`, as in `createTheme({ ...theme, palette })`, a color that's still the
 * default one is resolved again, so it follows the new palette. A symbol, so that copies of the
 * ring keep it, like the one `ThemeProvider` makes to merge a color scheme, and styles skip it.
 * `Symbol.for()` keeps the key the same across copies of the package.
 */
const defaultOutlineColorKey = Symbol.for('mui.material.focusVisibleDefaultOutlineColor');

/**
 * Returns `input` without the default `outlineColor` of a ring resolved before, so that the color is
 * resolved again. A color set by the theme author is kept.
 */
function getFocusVisibleInput(input: FocusVisibleInput): FocusVisibleInput {
  if (input === null || typeof input !== 'object' || !(defaultOutlineColorKey in input)) {
    return input;
  }
  const { [defaultOutlineColorKey]: defaultOutlineColor, ...rest } = input as Record<
    string | symbol,
    unknown
  >;
  if (rest.outlineColor === defaultOutlineColor) {
    delete rest.outlineColor;
  }
  return rest as FocusVisibleOptions;
}

// Merge the raw `focusVisible` input across `createTheme(options, ...args)` with the theme's own
// deep-merge semantics. The single-key wrapper is load-bearing — a raw value hits deepmerge's
// top-level plain-object guard (`deepmerge(true, obj)` drops the object).
// The default color of a ring resolved before is dropped ahead of the merge, which loses the symbol.
export function mergeFocusVisibleInput(
  optionsFocusVisible: FocusVisibleInput,
  args: readonly any[],
): FocusVisibleInput {
  return args.reduce(
    (acc, arg) =>
      arg && 'focusVisible' in arg
        ? deepmerge(acc, { focusVisible: getFocusVisibleInput(arg.focusVisible) })
        : acc,
    { focusVisible: getFocusVisibleInput(optionsFocusVisible) },
  ).focusVisible;
}

/**
 * Resolve the opt-in outer ring. `outlineColor` is the caller's default — a hex, the palette var,
 * or a scheme's primary — overridden by a user-provided `outlineColor`.
 */
export function resolveFocusVisible(
  input: true | FocusVisibleOptions,
  outlineColor: string,
): React.CSSProperties {
  const { insetOverrides, ...options } =
    input === true
      ? ({} as FocusVisibleOptions)
      : (getFocusVisibleInput(input) as FocusVisibleOptions);
  const ring: Record<string | symbol, unknown> = {
    outlineStyle: 'solid',
    outlineColor,
    outlineWidth: 2,
    outlineOffset: defaultOutlineOffset,
    // invisible shadow for parent component with solid background (AppBar, Snackbar, Alert) can control the ring color.
    boxShadow: `var(${focusVisibleShadowVar}, 0 0)`,
    ...options,
  };
  if (options.outlineColor === undefined) {
    ring.outlineColor = outlineColor;
    ring[defaultOutlineColorKey] = outlineColor;
  }
  return ring as React.CSSProperties;
}

export function attachFocusVisible(
  theme: FocusVisibleTheme,
  input: FocusVisibleInput,
  outlineColor: string,
) {
  if (input == null || input === false) {
    delete theme.unstable_focusVisibleInsetOverrides;
    return;
  }
  const { insetOverrides } = input === true ? ({} as FocusVisibleOptions) : input;
  theme.focusVisible = resolveFocusVisible(input, outlineColor);
  if (insetOverrides) {
    theme.unstable_focusVisibleInsetOverrides = deepmerge(
      theme.unstable_focusVisibleInsetOverrides ?? {},
      insetOverrides,
    );
  }
}

const outlineWidthKeywords = new Set([
  'thin',
  'medium',
  'thick',
  'inherit',
  'initial',
  'unset',
  'revert',
  'revert-layer',
]);

const standaloneBoxShadows = new Set([
  'none',
  'initial',
  'inherit',
  'unset',
  'revert',
  'revert-layer',
]);

function toInsetBoxShadow(boxShadow: string) {
  return standaloneBoxShadows.has(boxShadow.trim().toLowerCase()) || /\binset\b/.test(boxShadow)
    ? boxShadow
    : `inset ${boxShadow}`;
}

function getInsetOutlineOffset(
  outlineWidth: React.CSSProperties['outlineWidth'],
  outlineOffset: React.CSSProperties['outlineOffset'] = defaultOutlineOffset,
): React.CSSProperties['outlineOffset'] {
  if (typeof outlineWidth === 'number') {
    return -outlineWidth;
  }
  if (
    typeof outlineWidth === 'string' &&
    !outlineWidthKeywords.has(outlineWidth.trim().toLowerCase())
  ) {
    return `calc(-1 * ${outlineWidth})`;
  }
  return typeof outlineOffset === 'number' ? -outlineOffset : `calc(-1 * ${outlineOffset})`;
}

function getDefaultInsetRing({ outlineOffset, outlineWidth, boxShadow }: React.CSSProperties) {
  return {
    outlineOffset: getInsetOutlineOffset(outlineWidth, outlineOffset),
    ...(typeof boxShadow === 'string' && { boxShadow: toInsetBoxShadow(boxShadow) }),
  };
}

export function applyFocusVisible(
  this: FocusVisibleTheme,
  position: 'inset' | 'outset',
): React.CSSProperties {
  const ring = this.focusVisible;
  if (!ring) {
    return {};
  }
  if (position === 'outset') {
    return ring;
  }
  const insetOverrides = this.unstable_focusVisibleInsetOverrides;
  return {
    ...ring,
    ...getDefaultInsetRing({
      ...ring,
      outlineWidth: insetOverrides?.outlineWidth ?? ring.outlineWidth,
    }),
    ...insetOverrides,
  };
}

export function insetFocusVisibleAtLeast(
  ring: React.CSSProperties,
  depth: number,
): React.CSSProperties {
  const { outlineOffset = 0 } = ring;
  return {
    ...ring,
    outlineOffset:
      typeof outlineOffset === 'number'
        ? Math.min(outlineOffset, -depth)
        : `min(${outlineOffset}, ${-depth}px)`,
  };
}
