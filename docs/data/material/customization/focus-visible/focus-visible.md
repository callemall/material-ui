# Focus visible

<p class="description">Apply an outline or inset keyboard focus across Material UI components.</p>

Material UI draws a keyboard focus indicator through CSS, on by default starting from v10.

## Usage

The theme renders a focus indicator on every [ButtonBase](/material-ui/api/button-base/)-derived component when it receives **keyboard** focus.
The default focus indicator is a two-pixel solid outline with `palette.primary.main` color, offset by two pixels:

{{"component": "file://./demos/default/index.ts"}}

:::info

Why an outline

CSS `outline` is the most common indicator found in the web standard that works in most environment including high-contrast color mode.
:::

### Inner focus indicator

Some components, for example `Tab`, render the focus indicator from the inside to avoid `overflow`-clipped container or overlapping with other elements.

{{"component": "file://./demos/inner/index.ts"}}

To see the full list of components that show inner focus indicator, check out the [full demo](#full-focus-visible-demo) below.

### Colored surface container

Components that support keyboard focus visible will show another layer of box-shadow indicator when they render within `AppBar`, `Alert`, and `SnackbarContent`. This comes by default, unless a custom box-shadow is provided.

{{"component": "file://./demos/colored-surface/index.ts"}}

### Contained button group

In a contained `ButtonGroup`, the neighboring buttons can have the indicator's color.
The focused button also gets a ring inside its edge, in its text color, so it stays outlined next to them.

## Customization

The `focusVisible` can be customized by passing a CSS object to merge with the default styles.

### Turning the indicator off

Set `focusVisible` to `false` to turn the indicator off, for example when your app styles keyboard focus itself:

```js
import { createTheme } from '@mui/material/styles';

const theme = createTheme({ focusVisible: false });
```

Components then go back to their own focus styles, such as the backgrounds listed in [Component focus-visible styles are replaced by the theme](#component-focus-visible-styles-are-replaced-by-the-theme).

:::warning
Most buttons have no other keyboard focus style than the ring and the focus ripple, and the ripple is off by default.
With `focusVisible: false`, style the `.Mui-focusVisible` class yourself, or turn the ripple on with `disableRipple: false` in the `MuiButtonBase` default props.
:::

### Changing the outline color

To customize the outline, for example changing the color, pass an object with specified outline color to the `focusVisible` node to merge with the default outline styles:

```js
// Recolor only; width and offset stay at the curated 2px.
createTheme({ focusVisible: { outlineColor: '#9c27b0' } });
```

{{"component": "file://./demos/recolor/index.ts"}}

### Use box-shadow as a second layer

A `boxShadow` can be **additive** on top of the outline. This is useful for a two-color ring (WCAG technique [C40](https://www.w3.org/WAI/WCAG21/Techniques/css/C40)) that stays visible on any background. Material UI insets the box-shadow automatically on the inner focus indicator components, so a plain single-layer value works everywhere:

```js
createTheme({
  focusVisible: {
    /* inner indicator */
    outlineColor: '#F9F9F9',
    outlineOffset: 0,
    /* outer indicator */
    boxShadow: '0 0 0 4px #193146',
  },
});
```

:::info
Components with their own focus box-shadow compose both layers — for example, the Button and Fab keep their focus elevation and render the box-shadow above together with it.
:::

:::warning
Use a single box-shadow layer. A comma-separated value is not supported: only the first layer is inset on the inner focus indicator components, so every layer after it stays outset and is clipped away. To use several layers on those components, set them in [`insetOverrides`](#customizing-the-inner-focus-indicator).

For a two-color ring, stack `outlineColor` and `boxShadow` as shown above rather than stacking two box-shadow layers.
:::

{{"component": "file://./demos/box-shadow/index.ts"}}

To draw a different box-shadow on the inner focus indicator components, see [Customizing the inner focus indicator](#customizing-the-inner-focus-indicator).

### Replace outline with box-shadow

To replace the outline entirely with a box-shadow indicator, hide the outline with `outlineColor: 'transparent'`:

```js
createTheme({
  focusVisible: {
    outlineColor: 'transparent',
    boxShadow: '0 0 0 3px #1976d2',
  },
});
```

:::success
Hide the outline with `outlineColor: 'transparent'`, not `outline: 'none'`. In [forced-colors mode](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors) the browser strips the box-shadow and forces the outline to a system color, so a transparent outline reappears as the indicator. `outline: 'none'` removes it, leaving no keyboard focus indicator at all.
:::

### Customizing the inner focus indicator

Starting from v9.6, use `insetOverrides` to change the indicator of the [inner focus indicator](#inner-focus-indicator) components.
It takes CSS properties, and those components merge them over the rest of `focusVisible`:

```js
createTheme({
  focusVisible: {
    outlineWidth: 2,
    outlineOffset: 1,
    boxShadow: '0 0 0 1px #fff',
    insetOverrides: {
      boxShadow: 'inset 0 0 0 3px #fff',
    },
  },
});
```

{{"component": "file://./demos/inset-overrides/index.ts"}}

Without `insetOverrides`, the inner focus indicator components use `outlineOffset: -outlineWidth`, so the outline sits just inside the edge.
They also draw the `boxShadow` inset.
With a keyword `outlineWidth` (`thin`, `medium`, or `thick`), they use the negative `outlineOffset` instead.

These components set the whole indicator in their own focus selector, so a style override of another component does not change it.
For example, a `MuiButtonBase` override does not reach `MenuItem`, and a `MuiIconButton` override does not reach the `TablePagination` action buttons.
To change their indicator, use `insetOverrides` or the style overrides of each component.

:::info
`Tab` draws the outline at least 6px inside its edge, so an outline up to 4px wide does not overlap the selected tab indicator.
Only the outline moves: an inset `boxShadow` from `insetOverrides` stays at the edge, so on `Tab` it sits outside the outline.
To draw a different indicator on `Tab`, use `theme.applyFocusVisible()` in a `MuiTab` style override, as described in [Choosing the indicator of a component](#choosing-the-indicator-of-a-component).
:::

### Choosing the indicator of a component

Each component already draws its indicator outside or inside its edge, based on where it usually sits.
When a component sits somewhere else, use `theme.applyFocusVisible('outset')` or `theme.applyFocusVisible('inset')` in its focus selector to draw the other indicator.
`'outset'` returns `theme.focusVisible`, and `'inset'` returns it with `insetOverrides` merged over it.
Call it on the theme, as `theme.applyFocusVisible()`. A destructured method doesn't work.

For example, a menu with padding leaves room to draw the indicator of `MenuItem` outside:

{{"component": "file://./demos/offset/index.ts"}}

The same method draws the inner indicator on a custom component inside a clipping container:

```js
const Item = styled('div')(({ theme }) => ({
  '&:focus-visible': theme.applyFocusVisible('inset'),
}));
```

`'outset'` only replaces the properties that `theme.focusVisible` sets.
If `insetOverrides` sets another property, such as `borderRadius`, set its outside value in the same override.

:::warning
Move the indicator outside only when the container leaves room for it.
Otherwise, the container clips the indicator, or the indicator overlaps neighboring elements.
:::

## Full focus visible demo

The complete set of components that render the focus indicator. Use the keyboard (<kbd>Tab</kbd> and arrow keys) to move focus and reveal the ring.

{{"component": "file://./demos/full/index.ts"}}

## Caveats

### Checkbox and Radio custom icons must be SVG

The Checkbox and Radio attach the focus indicator to the first `<svg>` element inside the component. When customizing them with the `icon` and `checkedIcon` props, the custom icon must render an `<svg>` element — icons rendered as other elements, such as font icons or `<img>`, do not receive the focus indicator.

The indicator hugs whatever box the svg renders at, so smaller replacement icons get a proportionally tighter ring with no extra tuning.

:::success
[`SvgIcon`](/material-ui/icons/#svgicon) is recommended to wrap custom svgs to get consistent styles.
:::

{{"component": "file://./demos/custom-icons/index.ts"}}

### Component focus-visible styles are replaced by the theme

Some components have a keyboard focus style of their own: a translucent background or overlay on the `Chip`, `MenuItem`, `ListItemButton`, `AccordionSummary`, `PaginationItem`, `CardActionArea`, `Autocomplete` options, and the `Slider` thumb, the browser outline on `Link`, and a gray outline on `Rating`.
The theme's indicator replaces these styles, so it's the only focus indicator and it looks the same across all components. Hover, selected, and active styles are unchanged.
With `focusVisible: false`, the components use their own focus styles again.

### Recomposing a theme with a palette change

Spreading a created theme into `createTheme()` while changing the palette keeps the indicator color resolved from the original palette. Re-pass `focusVisible` in the same call so the color re-derives from the new palette:

```js
const base = createTheme();

// ✅ re-pass focusVisible to re-derive the color from the new palette
createTheme({
  ...base,
  palette: { primary: { main: '#2e7d32' } },
  focusVisible: true,
});
```
