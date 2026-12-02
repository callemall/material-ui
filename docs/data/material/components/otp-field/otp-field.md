---
productId: material-ui
title: React OTP Field component
components: OTPField, OTPFieldInput, OTPFieldSeparator, FormControl, FormLabel, FormHelperText
githubSource: packages/mui-material/src/OTPField
---

# OTP Field

<p class="description">OTP Fields let users type, paste, or autofill a one-time password.</p>

Use an OTP Field for a fixed-length code, such as a sign-in code sent by text message or a recovery code printed on a card.

{{"component": "@mui/internal-core-docs/ComponentLinkHeader"}}

## Basic OTPField

`OTPField` displays six inputs by default, each accepting one digit. Use `length` to change how many characters the code contains.
Give the field a `label` and use `helperText` to tell users where to find their code.

Try pasting a six-digit code into the first input. On supported browsers, the default `autoComplete="one-time-code"` also lets users fill the code from a text message.

{{"component": "file://./demos/basic/index.ts"}}

## Variants

Choose `outlined` (default), `filled`, or `standard` to match a `TextField` in the same form.
Each character uses the selected variant, with one label above the group.

{{"component": "file://./demos/variants/index.ts"}}

## Form props

Set `required` to prevent form submission until the code is complete.
A `readOnly` field stays focusable and submits its value. A `disabled` field is skipped during keyboard navigation and form submission.
Use `mask` to conceal the characters on screen. The form still submits the original code.

{{"component": "file://./demos/form-props/index.ts"}}

## Controlled and uncontrolled values

The field value is a single string, so a code like `"0123"` keeps its leading zero.
Use `defaultValue` to set an initial code and let the field manage edits. To control the field, pass `value` and update it in `onValueChange`. An empty code is `''`.

In the controlled example, entering another digit updates the count in the helper text.

{{"component": "file://./demos/state/index.ts"}}

Use `details.reason` in `onValueChange(code, details)` to distinguish typing, pasting, and deletion. Call `details.cancel()` to reject the proposed change.

## Validation

Use `validationType` to accept digits (`numeric`, the default), letters A–Z and a–z (`alpha`), or both (`alphanumeric`). Choose `none` to allow other characters.
All modes strip whitespace and limit the code to `length` characters. Use `inputMode` to choose a different mobile keyboard.

Use `onValueInvalid` to give feedback when the field filters out characters. The callback receives the text the user typed or pasted.
In this example, typing a letter sets `error` and displays "Use digits 0–9." in the helper text. Enter a digit to clear the error.

{{"component": "file://./demos/validation/index.ts"}}

## Grouped recovery code

To match the grouping on a recovery card, place an `OTPFieldSeparator` between two `OTPFieldInput` children. It displays a hyphen by default. Pass children to the separator to change what it displays.
Set `length` to the number of character inputs. Separators are decorative and contribute no characters to the value.

Paste `ab1-cd2` into the example. The alphanumeric filter removes the hyphen, then `normalizeValue` converts the letters to uppercase. The field displays `AB1-CD2` and its value is `"AB1CD2"`.
If you supply a normalizer, applying it to an already normalized code should give the same result.

{{"component": "file://./demos/grouped/index.ts"}}

## Sizes

Use `size="small"` for more compact character inputs. The default size is `medium`.

{{"component": "file://./demos/sizes/index.ts"}}

## Color

The `color` prop sets the color of the label and the active character's outline or underline when the field is focused.
The default is `primary`, and the `error` state takes precedence.
Use `focused` to show the highlight without moving keyboard focus. For a partially entered code, the first empty character is highlighted until you focus a character.

{{"component": "file://./demos/color/index.ts"}}

## Full width

Set `fullWidth` to make the character inputs share the available width equally. Separators keep their natural width.

{{"component": "file://./demos/full-width/index.ts"}}

## Form submission

Set `name` on `OTPField` to submit the whole code under one form key. For example, `name="pin"` lets the submit handler read `new FormData(form).get('pin')`.
If the field is outside the form, pass the form's `id` to the `form` prop.

Submit an incorrect four-digit PIN to see the error message and return focus to the first input. Then try `0012`. The submit handler receives all four digits, including both leading zeros.

{{"component": "file://./demos/form/index.ts"}}

Use `onValueComplete(code, details)` to respond when the user finishes entering a code or pastes a complete one. Set `autoSubmit` to submit the associated form after this callback runs.

An uncontrolled field keeps its current code when the form resets, even if you supplied `defaultValue`.
To restore an initial code on reset, use a [controlled field](#controlled-and-uncontrolled-values) and set its value in the form's `onReset` handler.

## Customization

### Individual inputs

Set `id`, `name`, and `value` on `OTPField`. The field assigns the first character its `id`, derives an ID for each subsequent character, and submits the whole code under one name. These rules also apply when you pass a JSX element to `OTPFieldInput.render`.

Pass per-character attributes, event handlers, or a ref to an `OTPFieldInput` child. In this example, `aria-label` gives the second input the accessible name "Check digit", and `slotProps.group.sx` adds space between the inputs.

```jsx
import OTPField, { OTPFieldInput } from '@mui/material/OTPField';

<OTPField label="Check code" length={2} slotProps={{ group: { sx: { gap: 2 } } }}>
  <OTPFieldInput />
  <OTPFieldInput aria-label="Check digit" />
</OTPField>;
```

The field's `ref` points to the outer container. Use `inputRef` to focus the first input programmatically or `autoFocus` to focus it on mount.
For spacing around the whole field, use `sx` or set the `FormControl` margin with `slotProps.root.margin`.

### Rendering custom elements

Use `render` to change the field's outer element while keeping its styles and `FormControl` context.
The example renders a `<section>` and uses `slotProps.formHelperText.render` to announce when all four digits have been entered.

{{"component": "file://./demos/render/index.ts"}}

The `label`, `group`, and `formHelperText` slots accept `render(props, state)` through `slotProps`. Use `state.complete` in a render callback or the group's `data-complete` attribute in CSS to respond to a complete code.
To set the group's `className` or `style` based on field props such as `size` or `error`, return them from the `slotProps.group` callback.

Spread the supplied props onto your element and forward its ref. Both `OTPFieldInput` and `OTPFieldSeparator` accept `render` directly. For a custom character input, forward the props and ref to a native `<input>` to preserve focus, typing, and paste.

Use `slots` to replace an entire component. A replacement takes precedence over `render` for that slot. When replacing `slots.root`, forward its props and ref to a `FormControl` so the label and helper text still reflect the field's error and disabled states. See the [OTP Field slots](/material-ui/api/otp-field/#slots).

### Theme overrides

Set whole-field defaults such as `variant`, `size`, and `color` under `components.MuiOTPField`. Its `styleOverrides` keys are `root`, `label`, `group`, and `formHelperText`.

Use `MuiOTPFieldInput` to customize every character input, including the ones the field creates for you. Use `MuiOTPFieldSeparator` to customize separators. Both components support `defaultProps`, `styleOverrides.root`, and theme variants.
The example makes the characters bold with `MuiOTPFieldInput.styleOverrides.root` and displays a slash with `MuiOTPFieldSeparator.defaultProps.children`.

{{"component": "file://./demos/theme/index.ts"}}

To style the inputs or separators in a single field, use `& .MuiOTPFieldInput-root` or `& .MuiOTPFieldSeparator-root` in the field's `sx` prop.
The same selectors work in a `MuiOTPField` theme variant, for example to change the input width when `size="small"`. You can import the class names as `otpFieldInputClasses.root` and `otpFieldSeparatorClasses.root` from `@mui/material/OTPField`. Learn more about [themed components](/material-ui/customization/theme-components/).

To style the boxes around the characters, target the Material input for the selected variant.
For example, `sx={{ '& .MuiOutlinedInput-root': { borderRadius: '50%' } }}` on an outlined `OTPField` rounds every box.

### Data attributes

Use data attributes to style the field as the user types. For example, `&[data-filled]` in `MuiOTPFieldInput.styleOverrides.root` selects each filled character, and `.MuiOTPField-group[data-complete]` selects the row once the code is complete.
You can also import the attribute names from `@mui/material/OTPField` for use in JavaScript.

| Element             | Example attribute             | Export                            |
| :------------------ | :---------------------------- | :-------------------------------- |
| `group` slot        | `data-complete`               | `OTPFieldRootDataAttributes`      |
| `OTPFieldInput`     | `data-filled`                 | `OTPFieldInputDataAttributes`     |
| `OTPFieldSeparator` | `data-orientation="vertical"` | `OTPFieldSeparatorDataAttributes` |

## Anatomy

The root `FormControl` contains the optional `FormLabel`, the group of character inputs, and the optional `FormHelperText`.
Each native character input sits inside an `OutlinedInput`, `FilledInput`, or `Input`.
This simplified HTML shows a four-digit PIN with an `OTPFieldSeparator` between two pairs of outlined inputs.

```html
<div class="MuiOTPField-root">
  <label class="MuiOTPField-label" id="pin-label" for="pin">PIN</label>
  <div
    class="MuiOTPField-group"
    role="group"
    aria-labelledby="pin-label"
    aria-describedby="pin-helper-text"
  >
    <div class="MuiOutlinedInput-root">
      <input class="MuiOTPFieldInput-root" id="pin" aria-labelledby="pin-label" />
    </div>
    <div class="MuiOutlinedInput-root">
      <input
        class="MuiOTPFieldInput-root"
        id="pin-2"
        aria-label="Character 2 of 4"
      />
    </div>
    <div class="MuiOTPFieldSeparator-root" aria-hidden="true">-</div>
    <div class="MuiOutlinedInput-root">
      <input
        class="MuiOTPFieldInput-root"
        id="pin-3"
        aria-label="Character 3 of 4"
      />
    </div>
    <div class="MuiOutlinedInput-root">
      <input
        class="MuiOTPFieldInput-root"
        id="pin-4"
        aria-label="Character 4 of 4"
      />
    </div>
  </div>
  <p class="MuiOTPField-formHelperText" id="pin-helper-text">
    Enter all four digits.
  </p>
</div>
```

A visually hidden text input follows the root as a sibling. It holds the full code for native form validation and submission.

## Accessibility

### Labels and descriptions

Give the field a visible `label`. It names both the group and the first input, and clicking it focuses that input. For a field without a visible label, set `aria-label` or `aria-labelledby` on `OTPField`.

The field generates the input IDs and links the label to the first one. To choose the IDs, set `id` on `OTPField`. For example, `id="pin"` gives the first two inputs the IDs `pin` and `pin-2`. Each `OTPFieldInput` ignores an `id` passed directly to it.

The helper text describes the group and each character input. Set `aria-describedby` on the field to include another description.
If you customize the label or helper text, set its ID through `slotProps.label.id` or `slotProps.formHelperText.id` and forward the supplied attributes.

Subsequent inputs have positional labels, such as "Character 2 of 6". The [theme locale](/material-ui/guides/localization/#locale-text) supplies the translations.
Use `getInputAriaLabel(position, length)` to customize these labels. Positions start at one. To name a single input after the first, pass `aria-label` to that `OTPFieldInput`. To change the labels across your app, set `components.MuiOTPField.defaultProps.getInputAriaLabel`.

### Keyboard and focus

The field is one tab stop. Typing advances focus, and pasting fills consecutive inputs from the current position.
Use the left and right arrow keys to move in the visual direction, <kbd>Home</kbd> to reach the first character, and <kbd>End</kbd> to reach the first empty input or the last input when the code is complete.
Press <kbd>Tab</kbd> or <kbd>Shift</kbd>+<kbd>Tab</kbd> to leave the field.

If the code should read left to right in a right-to-left form, set `dir` on the group so arrow-key navigation follows the displayed order.

```jsx
<OTPField label="Verification code" slotProps={{ group: { dir: 'ltr' } }} />
```
