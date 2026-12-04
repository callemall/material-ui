---
productId: material-ui
title: React Number Field component
components: NumberField, FormControl, Input, FilledInput, OutlinedInput, InputLabel, FormHelperText, InputAdornment, IconButton
githubLabel: 'scope: number field'
githubSource: packages/mui-material/src/NumberField
---

# Number Field

<p class="description">Number Fields let users enter, format, and adjust numeric values.</p>

Use a number field for quantities, prices, and percentages. Users can type a value or adjust it with the stepper buttons or arrow keys.

{{"component": "@mui/internal-core-docs/ComponentLinkHeader"}}

## Basic NumberField

Use the `label` prop to describe the value the user should enter.
The default variant is `outlined`. Use `variant="filled"` or `variant="standard"` to change the appearance.

{{"component": "file://./demos/basic/index.ts"}}

## Form props

Set `required` to prevent submitting an empty field.
Use `readOnly` to prevent edits while allowing users to focus the field and copy its value. A `disabled` field is skipped during keyboard navigation and form submission.
Add `helperText` to explain what to enter.

{{"component": "file://./demos/form-props/index.ts"}}

## Controlled and uncontrolled values

Use `defaultValue` to set an initial value and let the field manage subsequent edits. Omit it to start empty.
To control the field, pass `value` and update it in `onValueChange`. Use a number for the value, or `null` for an empty field.

Use `onValueCommitted` when you need to respond after an adjustment finishes.
For example, type a number in the controlled field below, then leave the field to see the committed value update.
Arrow keys and mouse wheel steps commit immediately. Clicking a stepper button or dragging the scrub handle commits on release.
Both callbacks receive the reason for the change in their second argument (`details.reason`). Call `details.cancel()` in `onValueChange` to reject a change.

{{"component": "file://./demos/state/index.ts"}}

## Validation

Use `error` to display an error state and `helperText` to explain how to correct the value.
In this example, the user must order at least 10 items.

{{"component": "file://./demos/validation/index.ts"}}

## Minimum and maximum values

Use `min` and `max` to limit the value. The decrement button is disabled at the minimum and the increment button at the maximum.
Try typing 11 in the first field below. With `max={10}`, `onValueChange` reports 10 and the field displays 10 when you leave it.

Set `allowOutOfRange` to keep a value typed or pasted outside the range, as in the second field. Stepping still respects the limits.

{{"component": "file://./demos/constraints/index.ts"}}

## Stepping

Use `step` to set the amount added or subtracted by the buttons and the <kbd>Arrow Up</kbd> and <kbd>Arrow Down</kbd> keys.
The default step is `1`.
Use `smallStep` and `largeStep` to set the step while holding <kbd>Alt</kbd> (<kbd>Option</kbd> on macOS) and <kbd>Shift</kbd>, respectively.
Their defaults are `0.1` and `10`.

When bounds are set, <kbd>Home</kbd> moves to `min` and <kbd>End</kbd> moves to `max`.

Set `snapOnStep` to snap to step intervals starting at `min`, or `0` if `min` is omitted.

{{"component": "file://./demos/steps/index.ts"}}

### Mouse wheel

Set `allowWheelScrub` to adjust the value with the mouse wheel while the input is focused and hovered.
Wheel stepping is disabled by default.

```jsx
<NumberField label="Quantity" defaultValue={5} allowWheelScrub />
```

## Formatting and localization

Use `format` to display currencies, percentages, units, or a specific number of decimal places.
It accepts the options supported by `Intl.NumberFormat`.
Use `locale` to control formatting and parsing independently of the browser's locale.

The value and value callbacks use unformatted numbers or `null`, regardless of the display format.
For example, a value of `0.125` is displayed as `12.5%` with percent formatting.

{{"component": "file://./demos/format/index.ts"}}

## Control placement

By default, the stepper buttons appear side by side at the end of the input.
Use `controlsPosition="split"` to place one button on each side, or `"stacked"` to stack them at the end. Start and end follow the text direction.
Use `controlsPosition={false}` to hide both buttons.

{{"component": "file://./demos/controls-position/index.ts"}}

To style each side of a split field separately, use `ownerState.position` (`'start'` or `'end'`) in the `slotProps.controls` callback.

## Scrubbing

Set `scrubAreaPosition` to `"start"` or `"end"` to add a handle that users can drag to adjust the value.
You can place the handle on either side regardless of the stepper button layout.

{{"component": "file://./demos/scrub-area-placement/index.ts"}}

### Direction and sensitivity

Dragging adjusts the value horizontally by default.
Set `slotProps.scrubArea.direction` to `"vertical"` for up/down dragging.
Increase `slotProps.scrubArea.pixelSensitivity` to require more pointer movement before the value changes.
Use `slotProps.scrubArea.teleportDistance` to set how far the cursor can move from the handle's center before wrapping back around.

{{"component": "file://./demos/scrub-area-options/index.ts"}}

### Custom handle and cursor

Use `slotProps.scrubArea` to customize the handle and `slotProps.scrubAreaCursor` to customize the cursor displayed during dragging.
Use `children` to change their icons and `sx` to style them. The example uses `ownerState.scrubbing` to highlight the handle during a drag.
The custom cursor appears during mouse drags in browsers that support pointer lock, except Safari.

{{"component": "file://./demos/scrub-area-customization/index.ts"}}

## Input adornments

Use `startAdornment` or `endAdornment` to place text, an icon, or a button next to the input.
Pass the content directly, as in `startAdornment="$"` and `endAdornment="/hr"` for an hourly rate.
When the same side also has a scrub handle or stepper buttons, the adornment sits closest to the input.
Adornments sit outside the editable value. To format the value itself according to the locale, use the [`format` prop](#formatting-and-localization).

{{"component": "file://./demos/adornments/index.ts"}}

## Sizes

Use `size="small"` for a smaller input and stepper buttons.

{{"component": "file://./demos/sizes/index.ts"}}

## Margin

The `margin` prop adjusts the vertical spacing of the number field.
The default is `none`. Use `dense` or `normal` to add space above and below the field.

{{"component": "file://./demos/margin/index.ts"}}

## Full width

Use `fullWidth` to fill the width of the field's container.

{{"component": "file://./demos/full-width/index.ts"}}

## Color

The `color` prop changes the highlight color when the field is focused.

{{"component": "file://./demos/color/index.ts"}}

## Form submission

Set `name` on `NumberField` to include its value in the form data.
For example, the field below displays `$5.00` and submits `5` under the name `price`.
If the field is outside the form, pass the form's ID to the `form` prop.

To support a reset button, use a controlled field and restore its initial value in the form's `onReset` handler.
An uncontrolled Number Field keeps its value when the form resets.

{{"component": "file://./demos/form/index.ts"}}

## Controlling the input

Use `slotProps.htmlInput` to pass attributes and event handlers to the HTML `<input>` element.
Use `slotProps.input` to customize the `OutlinedInput`, `FilledInput`, or `Input` component for the selected variant. For example, `slotProps.input.render` changes the element that groups the input and stepper buttons.
In this example, `borderRadius` rounds the outline and `enterKeyHint` changes the return key label on supported mobile keyboards.

```jsx
<NumberField
  label="Quantity"
  slotProps={{
    input: { sx: { borderRadius: 2 } },
    htmlInput: { enterKeyHint: 'done' },
  }}
/>
```

Set `value`, `defaultValue`, `disabled`, `readOnly`, and `required` on `NumberField` so they apply to the whole field.
Use `inputRef` to focus the input programmatically. A `ref` on `NumberField` points to the root element.

To handle an arrow key yourself, call `event.preventBaseUIHandler()` in `slotProps.htmlInput.onKeyDown` to skip the default step for that key.

## Customization

### Rendering custom elements

Use `render` to change the field's root element while keeping its styling and form behavior.
The following example passes `render={<section />}` to the field and uses `slotProps.formHelperText.render` to show the current value in the helper text.

{{"component": "file://./demos/render/index.ts"}}

A `render` callback receives the slot's props and the current field state. Spread the props onto the element to keep its event handlers, styles, and accessibility attributes.
If you render a custom component, forward its ref to the DOM element.
If you render a stepper button as another element, set that slot's `nativeButton` prop to `false`.

Use `slots` to replace a component entirely. A replacement takes precedence over `render` for that slot.
When replacing `slots.root`, forward its props and ref to a `FormControl` so the label shrinks on focus and both the label and helper text reflect the field's error state.
See the [Number Field slots](/material-ui/api/number-field/#slots) for the available components.

### Theme overrides

Use `components.MuiNumberField` in the theme to set defaults for all number fields.
The example uses `defaultProps` to set the field size to `small`, stack the buttons, and add a drag handle. It uses `styleOverrides` to color the buttons and outline the field while the user drags.

{{"component": "file://./demos/theme/index.ts"}}

In `styleOverrides.root`, use `& .MuiNumberField-htmlInput` to style the native input and `&.MuiNumberField-scrubbing` to style the field during a drag.

To add a custom size such as `large`, define a [theme variant](/material-ui/customization/theme-components/#variants).
In TypeScript, add the size to both `NumberFieldPropsSizeOverrides` and `FormControlPropsSizeOverrides`.

### Data attributes

Use data attributes such as `data-disabled`, `data-readonly`, `data-required`, and `data-scrubbing` to select slots by state.
For example, `.MuiNumberField-root[data-scrubbing]` matches the field while the user drags its handle.
For use in JavaScript, import the attribute names from `@mui/material/NumberField`.

| Slot              | Export                                     |
| :---------------- | :----------------------------------------- |
| `root`            | `NumberFieldRootDataAttributes`            |
| `input`           | `NumberFieldGroupDataAttributes`           |
| `htmlInput`       | `NumberFieldInputDataAttributes`           |
| `incrementButton` | `NumberFieldIncrementDataAttributes`       |
| `decrementButton` | `NumberFieldDecrementDataAttributes`       |
| `scrubArea`       | `NumberFieldScrubAreaDataAttributes`       |
| `scrubAreaCursor` | `NumberFieldScrubAreaCursorDataAttributes` |

## Anatomy

The Number Field component renders a root `<div>` that contains an optional label, the input group, and optional helper text.
The input group wraps the text input and the stepper buttons.
This example includes a drag handle before the input (`scrubAreaPosition="start"`).

```html
<div class="MuiNumberField-root">
  <label class="MuiNumberField-inputLabel" for="quantity">Quantity</label>
  <div class="MuiNumberField-input" role="group">
    <div class="MuiInputAdornment-root">
      <span class="MuiNumberField-scrubArea"><!-- Drag handle icon --></span>
    </div>
    <input
      class="MuiNumberField-htmlInput"
      id="quantity"
      aria-describedby="quantity-helper-text"
    />
    <div class="MuiNumberField-controls">
      <button class="MuiNumberField-decrementButton" aria-label="Decrease">
        <!-- Minus icon -->
      </button>
      <button class="MuiNumberField-incrementButton" aria-label="Increase">
        <!-- Plus icon -->
      </button>
    </div>
  </div>
  <p class="MuiNumberField-formHelperText" id="quantity-helper-text">
    Enter the number of items.
  </p>
</div>

<!-- During a mouse drag, the cursor appears in a portal when pointer lock is available. -->
<span class="MuiNumberField-scrubAreaCursor"><!-- Cursor icon --></span>
```

With split controls, the `controls` slot renders once on each side of the input.

A visually hidden native input follows the `root` slot as a sibling in the DOM.
To space adjacent fields, use `gap` on their flex or grid container.

## Accessibility

Give the field a visible `label`. Number Field links the label and any helper text to the native text input, generating an ID if needed.
For a field without a visible label, provide an accessible name through `slotProps.htmlInput`.

```jsx
<NumberField slotProps={{ htmlInput: { 'aria-label': 'Quantity' } }} />
```

Keyboard users can tab to the text input and adjust its value with the [stepping shortcuts](#stepping).
The stepper buttons are available to screen readers and are skipped in the default tab order.

This component is built on top of Base UI's [NumberField](https://base-ui.com/react/components/number-field) component.
