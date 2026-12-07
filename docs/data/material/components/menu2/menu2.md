---
productId: material-ui
title: React Menu v2 component
components: Menu2, Menu2Trigger, Menu2Popup, Menu2Item, Menu2LinkItem, Menu2CheckboxItem, Menu2RadioGroup, Menu2RadioItem, Menu2Submenu, Menu2SubmenuTrigger, Menu2SubmenuPopup, Menu2Group, Menu2GroupLabel, Menu2Separator
githubLabel: 'scope: menu'
materialDesign: https://m2.material.io/components/menus
waiAria: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
githubSource: packages/mui-material/src/Unstable_Menu2
---

# Menu v2

<p class="description">Menus display a list of choices on temporary surfaces. Menu v2 adds submenus, checkbox and radio items, and grouping.</p>

{{"component": "@mui/internal-core-docs/ComponentLinkHeader"}}

:::warning
Starting from v9.7, Material UI includes Menu v2 as an unstable component.
Import it from the `Unstable_Menu2` subpaths.
Its API can change in a minor release.

The [current Menu](/material-ui/react-menu/) doesn't change, and you can use both components in the same app.
:::

## Introduction

Menu v2 is a set of components that compose into a menu:

- **Menu**: the open state and behavior. It renders no element.
- **Trigger**: connects the element that opens the menu.
- **Popup**: the positioned menu surface and its transition.
- **Item**: an option for users to select.
- **Link Item**: an item that navigates.
- **Checkbox Item**, **Radio Group**, and **Radio Item**: items with a checked state.
- **Submenu**, **Submenu Trigger**, and **Submenu Popup**: the same parts for a nested menu.
- **Group**, **Group Label**, and **Separator**: the structure in a menu.

Each component is the default export of its own `@mui/material/Unstable_Menu2*` subpath.
The examples use local names such as `Menu` and `MenuItem`.
The import paths, theme keys, and CSS classes keep their `Menu2` names.

Build each menu only from these parts.
Do not put classic Menu and List components, such as `@mui/material/MenuItem`, `Divider`, and `ListSubheader`, inside a Menu v2 menu.
A classic `MenuItem` throws an error, also when you pass it to `render`.
To use another component, such as a router link, pass it to the `render` prop of a part.
See [Render and root slots](#render-and-root-slots).

## Why a new menu component

Submenus are [one of the most requested Menu features since 2018](https://github.com/mui/material-ui/issues/11723), but the current modal-based Menu can't support them.
Menu v2 uses [Base UI](https://base-ui.com/react/components/menu) to provide more menu building blocks and improve keyboard and screen reader support:

- **Nested menus** coordinate focus and keyboard navigation. Positioning follows the anchor and flips to avoid collisions.
- **Checkbox and radio items**, labeled groups, and link items provide built-in roles and ARIA attributes.
- **Disabled items stay focusable**, and content outside the menu remains available to screen readers.
- **The trigger component** handles the anchor, ARIA attributes, and keyboard opening.

Material UI supplies the styles and theming.
Base UI is included in `@mui/material`; no extra installation is needed, and apps that don't import Menu v2 don't bundle it.

See [Upgrade to Menu v2](/material-ui/migration/upgrade-to-menu-v2/) for the architecture, prop mappings, and behavior changes.

## Basic menu

Put `MenuTrigger` and `MenuPopup` inside `Menu`.
Pass the trigger element to the required `render` prop, and put the items inside `MenuPopup`.

{{"component": "file://./demos/basic/index.ts"}}

Selecting a `MenuItem` closes the menu by default.
Set `closeOnClick={false}` to prevent that item press from closing the menu.
Checkbox, radio, and link items stay open by default; set `closeOnClick` to close after selection.

:::warning
A custom trigger component must forward props and ref to its element, the same as [Tooltip](/material-ui/react-tooltip/), or the menu doesn't open.
Set `nativeButton={false}` on `MenuTrigger` when the supplied element doesn't render a native `<button>`.
:::

## Account menu

The trigger can be a composed element, such as an `IconButton` in a `Tooltip`.
`align="end"` on `MenuPopup` aligns the menu with the end of the trigger.

Give the `IconButton` a unique `id` so the menu can use it as its accessible label.
Tooltip uses its own `id` prop for the tooltip, not the button.

{{"component": "file://./demos/account/index.ts"}}

## Open a dialog

Render the Dialog outside the menu and open it from the `onClick` handler of a menu item.
By default, the item press closes the menu and focuses the trigger before the Dialog opens.
When the Dialog closes, focus returns to the trigger.

To return focus to the item instead, keep the menu open behind the Dialog.
Set `closeOnClick={false}` on the item so that selecting it doesn't close the menu:

```jsx
<>
  <Menu>
    <MenuTrigger render={<Button>Options</Button>} />
    <MenuPopup>
      <MenuItem
        aria-haspopup="dialog"
        closeOnClick={false}
        onClick={() => setDialogOpen(true)}
      >
        Properties
      </MenuItem>
    </MenuPopup>
  </Menu>
  <Dialog
    open={dialogOpen}
    onClose={() => setDialogOpen(false)}
    aria-labelledby="properties-title"
  >
    <DialogTitle id="properties-title">Properties</DialogTitle>
    <Button onClick={() => setDialogOpen(false)}>Done</Button>
  </Dialog>
</>
```

In Base UI 1.9.0, React Strict Mode can still close the menu when focus enters the Dialog during development.
In that case, the item is no longer available to receive focus. See [Base UI PR #6435](https://github.com/mui/base-ui/pull/6435) for the fix.

If the menu has no `MenuTrigger`, or if `MenuPopup` sets `finalFocus` to `false`, a ref, or a function, the Dialog can save the item as its return target even when the menu closes.
If the menu removes or hides that item, focus can move to the page body.
In that case, set `disableRestoreFocus` on Dialog and focus a trigger or anchor that stays visible:

```jsx
<Dialog
  open={dialogOpen}
  onClose={() => setDialogOpen(false)}
  disableRestoreFocus
  slotProps={{
    transition: {
      onExited: () => triggerRef.current?.focus({ preventScroll: true }),
    },
  }}
>
  {/* Dialog content */}
</Dialog>
```

## Submenu

Nest a `MenuSubmenu` in the item list.
Put `MenuSubmenuTrigger` and `MenuSubmenuPopup` inside it, with the items inside the popup.
The trigger can be wrapped in another component, but regular, link, checkbox, and radio items do not open a submenu.

{{"component": "file://./demos/submenu/index.ts"}}

By default, a submenu opens on mouse hover after 100 ms; a click does not bypass this delay.
Set `openOnHover={false}` on `MenuSubmenuTrigger` to open with a mouse click instead.
Touch taps, Enter, Space, and ArrowRight also open it, or ArrowLeft in right-to-left text.
See the [trigger API](/material-ui/api/menu-2-submenu-trigger/) for hover timing and arrow customization.
If you remove the arrow, keep another visible cue that the item opens a submenu.

Submenus nest to any depth and flip when they run out of room.
Escape closes the innermost submenu and returns focus to its trigger.
Pass `closeParentOnEsc` to `MenuSubmenu` to close the whole menu.

## Icon menu

Use `startAdornment` for an icon and `endAdornment` for a shortcut hint.
The end adornment uses the secondary text color and moves to the end of the item.
Set `inset` on an item without a start adornment to align its label with the other labels.

{{"component": "file://./demos/icon/index.ts"}}

## Checkbox and radio items

`MenuCheckboxItem` renders `role="menuitemcheckbox"` with its own indicator.
For a single choice in a set, put `MenuRadioItem` components in a `MenuRadioGroup`.
Both keep the menu open by default so users can change several options.

{{"component": "file://./demos/checkbox-radio/index.ts"}}

Read the new value from the first callback argument: `onCheckedChange(checked, eventDetails)` or `onValueChange(value, eventDetails)`.
For an uncontrolled item or group, use `defaultChecked` or `defaultValue`.
To change the icons, see [Checkbox and radio indicators](#checkbox-and-radio-indicators).

:::info
Menu v2 items do not have a `selected` prop.
Use checkbox or radio items for checked state.
:::

## Composed menu

The parts compose freely: checkbox items with shortcut hints, a submenu with a radio group, icon items, and a disabled item.

{{"component": "file://./demos/composed/index.ts"}}

## Grouped menu

`MenuGroup` and `MenuGroupLabel` label a set of related items.
The group refers to its label with `aria-labelledby`.
Use `MenuSeparator` between groups.

{{"component": "file://./demos/grouped/index.ts"}}

## Link items

`MenuLinkItem` renders a real anchor with `role="menuitem"`, so middle-click, right-click, and keyboard activation behave like a link.

{{"component": "file://./demos/link-items/index.ts"}}

A link item doesn't close the menu on click by default.
Set `closeOnClick` to close it, for example with client-side routing.

Use `render` for a router link that forwards props, ref, and children to an anchor:

```jsx
<MenuLinkItem render={<RouterLink to="/projects" />} closeOnClick>
  Projects
</MenuLinkItem>
```

The render function receives anchor props and the item state.
The [render and root-slot contracts](#render-and-root-slots) also apply; a custom root must forward props, ref, and children to an anchor.

:::warning
Unlike a classic `MenuItem` with `href`, `MenuLinkItem` does not support `disabled`.
:::

## Positioned menu

The `MenuPopup` props `side` and `align` place the menu relative to its anchor, and `sideOffset` and `alignOffset` move it.
The defaults are `side="bottom"` and `align="start"`.

Use the logical `inline-start` and `inline-end` sides to get the correct direction in right-to-left text.

Open the non-modal menu, then change the values for a live preview.
Press Escape or use the trigger to close it.

{{"component": "file://./demos/positioned/index.ts"}}

The menu flips when it collides with the edge of its container, and it follows its anchor on scroll and resize.

### Match the trigger width

Set `minWidth: 'var(--anchor-width)'` on `MenuPopup` to make the menu at least as wide as its trigger.
Longer items can still make the menu wider. To match the trigger width exactly, set `width` instead.

{{"component": "file://./demos/anchor-width/index.ts"}}

The popup inherits these CSS variables from the positioner:

- `--anchor-width` and `--anchor-height`: the dimensions of the anchor (the trigger by default).
- `--available-width` and `--available-height`: the space available for the popup.
- `--transform-origin`: the origin for popup animations relative to the anchor.

## Open on hover

Set `openOnHover` on `MenuTrigger` to open the menu when the pointer rests on the trigger.

{{"component": "file://./demos/hover/index.ts"}}

A menu that opens on hover isn't modal, so the rest of the page stays interactive.

On React 17, a `MenuTrigger` with `openOnHover` needs a unique `id` from the first render, such as a string literal.
An `id` that an effect sets later, such as one from `unstable_useId`, does not work.
Without such an `id`, the menu does not open on hover.

## Controlled menu

Pass `open` and `onOpenChange` to `Menu` to control the open state.
Keep `MenuTrigger` to connect the button to the popup and preserve keyboard navigation.

{{"component": "file://./demos/controlled/index.ts"}}

### Keep the menu open

`onOpenChange` receives the reason for the change in `eventDetails.reason`.
Call `eventDetails.cancel()` to prevent a close, for example on an outside press.
This works for controlled and uncontrolled menus.
On a modal menu, a second trigger click also reports `outside-press`, so the example below also keeps the menu open on a trigger click.

```jsx
<Menu
  onOpenChange={(open, eventDetails) => {
    if (!open && eventDetails.reason === 'outside-press') {
      eventDetails.cancel();
    }
  }}
>
  <MenuTrigger render={<Button>Options</Button>} />
  <MenuPopup>{/* Menu items */}</MenuPopup>
</Menu>
```

### Without a trigger

Use `MenuTrigger` for the button that opens the menu. It can be anywhere inside the same `Menu` in the React tree, not just next to `MenuPopup`.
If you cannot use a trigger, pass `anchor` to `MenuPopup` to set its position, as with `anchorEl` in the classic Menu.
In that case, connect the element to the popup yourself:

- Add `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls` to the element. Set the matching `id` on `MenuPopup`.
- Give `MenuPopup` an accessible name with `aria-label` or `aria-labelledby`.
- Pass `finalFocus` to `MenuPopup` to return focus to the element when the menu closes. Otherwise, focus can move to an unrelated element. `finalFocus` does not move focus from an element outside the menu, for example from a field in a Dialog that an item opens.

If the external button only uses `onClick` to open the menu, Enter focuses the menu container, not the first item.
ArrowDown and ArrowUp do not open the menu.
Without `MenuTrigger`, pressing Tab can move focus out of the menu without closing it.
`finalFocus` does not change this behavior: it only controls where focus goes when the menu closes.

## Max height menu

The menu limits its height to the viewport and to the space available at the anchor, and scrolls its content.
To set a smaller limit with the `sx` prop on `MenuPopup`, use `min(320px, var(--available-height))` to keep it within short screens.

Set the `--Menu2-listPadding` CSS variable on `MenuPopup` to change the padding above and below the items. The default is 8px.
Press End, then Home in this example. The 16px padding stays visible at both ends.

{{"component": "file://./demos/long/index.ts"}}

## Customization

Style the popup and items with `sx`, slots, or the `MuiMenu2*` theme keys.
See the [theme components](/material-ui/customization/theme-components/) guide for `defaultProps` and `styleOverrides`, and the [popup API reference](/material-ui/api/menu-2-popup/) for the slots and CSS classes.

### Slots

`Menu` and `MenuSubmenu` render no element and have no slots, DOM ref, or `sx` prop.
On `MenuPopup` and `MenuSubmenuPopup`, `ref`, `className`, `style`, `sx`, event handlers, and HTML attributes target the menu surface, which is the `root` slot.
Use `slotProps.positioner` for the positioned element and `slotProps.portal` for the stacking layer.
Set positioning props such as `side` and `align` on the popup.

The portal carries `theme.zIndex.modal` and keeps the menu and its modal interaction layer above other content, including Dialog.
Submenus stay within the root menu stacking context, so set `slotProps.portal.sx.zIndex` on `MenuPopup` to change the stacking level of the whole menu.

:::warning
A replacement `slots.portal` must provide its own stacking and closed-state styles.
To change the element and keep these styles, use `slotProps.portal.render`.
With `keepMounted`, the default portal hides after the exit transition, when its positioner becomes hidden.
:::

This demo wraps `MenuPopup` in `styled()` to set defaults, style the surface directly, and style items through their class selectors:

{{"component": "file://./demos/customized/index.ts"}}

### Trigger

`MenuTrigger` merges its behavior into the element you supply through `render`.
Style that element directly, or use a scoped state selector such as `.MuiMenu2Trigger-root.Mui-open`.
Trigger props, event handlers, and the ref belong on `MenuTrigger` or the supplied element, not on `Menu`.
The `render` prop also accepts a function with props and the trigger state as arguments.
Spread those props, including the ref, onto the element returned by the function.

This example uses `open` to rotate an arrow when the menu opens.
TypeScript infers the props and state types; no separate open state is needed.
The arrow transition follows [the reduced-motion setting](/material-ui/customization/transitions/#reduced-motion).

{{"component": "file://./demos/trigger-state/index.ts"}}

:::warning
While a menu or submenu is open, Base UI renders hidden `span` elements next to its trigger for focus and accessibility.
CSS sibling selectors (`+`, `~`, `:last-child`) can match these elements.
Style each part directly instead.
The focus guards have a `data-base-ui-focus-guard` attribute.
:::

### Render and root slots

Items (including submenu triggers), groups, labels, separators, and popups support two levels of replacement:

- **`render`** changes the root element or composes another component while keeping Material styles, theme overrides, and `sx` processing. Items also keep their ripple.
- **`slots.root`** replaces the entire styled root and takes precedence over `render`. It receives utility classes and Base UI behavior props, but no automatic Material styles, theme styles, ripple, or `sx` processing. Add these features in the replacement if needed.

In both cases, forward the supplied props, ref, and children to the root element to preserve behavior and accessibility.
Put item content in the item children.
With `render`, forward `props.children` to keep the ripple and any indicator; children set on the render element can replace them.
A root-slot replacement also receives the item content and indicator as children.
On `MenuPopup` and `MenuSubmenuPopup`, `render` changes the menu surface. Forward `style` too, so that the transition works.
The popup `portal`, `positioner`, `backdrop`, and `list` slots and the item `indicator` slots take `render` in their slot props, not `component`.
It changes the slot element and keeps its styles. A replacement slot takes precedence over `render`.

Use `slotProps.root` for root attributes, a ref, and `sx`.
Its callback receives the props and the live state.
On `MenuPopup` and `MenuSubmenuPopup`, it receives only the props.
The render function receives only the Base UI state of the part, as in Base UI.
The sections below describe the state and visual options for each part.

### Item

`MenuItem` renders a styled `<div>` by default.
A render function receives props and the Base UI item state: `highlighted` and `disabled`.
For example, wrap the root element in a Tooltip:

```jsx
<MenuItem
  render={(props) => (
    <Tooltip title="Create a file" describeChild>
      <div {...props} />
    </Tooltip>
  )}
>
  File
</MenuItem>
```

An element such as `render={<button />}` or `slots={{ root: 'button' }}` sets `nativeButton` automatically.
For a custom component or render function that returns a native button, set `nativeButton` explicitly.

Use the root-slot callback to style an item by state:

```jsx
<MenuItem
  slotProps={{
    root: ({ highlighted }) => ({
      sx: { fontWeight: highlighted ? 700 : 400 },
    }),
  }}
>
  File
</MenuItem>
```

Checkbox and radio items also expose `checked`; submenu triggers expose `open`.
The `open` state becomes false when closing starts, even while the exit animation runs.
Use `slots.indicator` and `slotProps.indicator` to customize the indicator separately.

### Groups

`MenuGroup` and `MenuRadioGroup` render a `<div>` by default.
The `MenuGroup` state has no fields.
The `MenuRadioGroup` state contains only `disabled`, not the selected value; use `value` and `onValueChange` to control that value.

### Labels and separators

`MenuGroupLabel` renders a `<div>` by default.
Set `color` to `"primary"` or `"inherit"` to change the text color.
Set `disableGutters` to remove the left and right padding.
With `inset`, the label starts at the label column of inset items.
Use `sx` for style overrides and `render` to change the element:

```jsx
<MenuGroupLabel color="primary" inset sx={{ fontWeight: 700 }} render={<p />}>
  Projects
</MenuGroupLabel>
```

The default label stays non-sticky; there is no `disableSticky` prop.

`MenuSeparator` uses a `Divider` rendered as a `<div>`, with menu spacing.
Set `absolute`, `flexItem`, `textAlign`, and `variant` on `MenuSeparator` to use the corresponding Divider styles.
The `inset` variant starts at the label column of items with a start adornment or `inset`.
Use `sx` for custom spacing:

```jsx
<MenuSeparator variant="inset" sx={{ my: 1.5 }} />
```

For both parts, the top-level visual props apply to the default styled root, including when you use `render`.
With `slots.root`, provide appearance in the replacement component.
The `orientation` prop still controls separator semantics.

The label state has no fields.
The separator state contains `orientation`, which is `"horizontal"` or `"vertical"`.

### Shared theme styles

`MuiMenu2Popup.styleOverrides` also applies to matching submenu popup slots.
`MuiMenu2Item.styleOverrides` applies to the default styled item roots, including link, checkbox, and radio items and submenu triggers.
It also applies to their `startAdornment` and `endAdornment` slots.
The `divider`, `gutters`, and `inset` overrides apply when the corresponding state matches.
Use `styleOverrides.startAdornment` to change the color or the column width of the start adornment.
The `indicator` slot of checkbox and radio items, and inset group labels and separators, use fixed offsets for the default width.
Change these offsets too.
Theme variants are shared too; menu variants apply only to the `root` slot.

Component-specific styles apply after shared styles, with `sx` last; CSS specificity still applies.
Callbacks receive the owner state of the rendered component.
On items, it contains the props and the live state. On popups, it contains only the props.
Utility classes remain component-specific, and **`defaultProps` are not shared** between theme keys.

To change the background of the highlighted item for both keyboard and pointer navigation, target `[data-highlighted]` in the shared item root.
This selector overrides the default focus and hover backgrounds.

```jsx
createTheme({
  components: {
    MuiMenu2Item: {
      styleOverrides: {
        root: {
          '&[data-highlighted]': { backgroundColor: 'pink' },
        },
      },
    },
  },
});
```

### State data attributes

Menu v2 also provides these Base UI `data-*` attributes for CSS selectors and Tailwind CSS:

| Element                                                     | Attributes                                                                                        |
| :---------------------------------------------------------- | :------------------------------------------------------------------------------------------------ |
| Root menu trigger                                           | `data-popup-open`, `data-pressed`, `data-disabled`                                                |
| `MenuItem` root                                             | `data-highlighted`, `data-disabled`                                                               |
| `MenuLinkItem` root                                         | `data-highlighted`                                                                                |
| `MenuCheckboxItem` and `MenuRadioItem` roots and indicators | `data-highlighted`, `data-disabled`, `data-checked`, `data-unchecked`                             |
| `MenuSubmenuTrigger` root                                   | `data-popup-open`, `data-highlighted`, `data-disabled`                                            |
| Popup `root` slot                                           | `data-open`, `data-closed`, `data-side`, `data-align`, `data-starting-style`, `data-ending-style` |
| `positioner` slot                                           | `data-open`, `data-closed`, `data-side`, `data-align`                                             |
| Optional `backdrop` slot                                    | `data-open`, `data-closed`, `data-starting-style`, `data-ending-style`                            |

State attributes have an empty value when active and are absent otherwise: use `[data-checked]`, not `[data-checked="true"]`.
Checked items and their indicators have either `data-checked` or `data-unchecked`.
`data-side` and `data-align` contain the resolved placement after collision handling.

Triggers use `data-popup-open`, not `data-open`.
On the root trigger, `data-pressed` follows the open state.
`data-disabled` is present when you set `disabled` on `Menu` or on `MenuTrigger`.
Disabled items can also have `data-highlighted`.
Use `.Mui-focusVisible` to style the keyboard focus indicator.

The `portal` and `list` slots and the submenu arrow have no automatic state attributes.
Custom slots must forward the supplied props and ref.
Internal `data-mui-*` markers are not part of this styling contract.

For example, after the [Tailwind CSS v4 setup](/material-ui/integrations/tailwindcss/tailwindcss-v4/), style a checked item with a presence variant:

```jsx
<MenuCheckboxItem className="data-[checked]:font-semibold">
  Show toolbar
</MenuCheckboxItem>
```

### Checkbox and radio indicators

Use `icon` and `checkedIcon` on `MenuCheckboxItem` and `MenuRadioItem` to change the unchecked and checked icons.
The icons use `fontSize="small"`, unless the icon element sets its own `fontSize`.
Set an icon to `null` to hide it for that state.
The empty indicator stays in place, so the item text stays aligned.

{{"component": "file://./demos/indicator-icons/index.ts"}}

To change the icons of all checkbox items, set `icon` and `checkedIcon` in the theme `defaultProps`:

```jsx
const theme = createTheme({
  components: {
    MuiMenu2CheckboxItem: {
      defaultProps: {
        icon: <StarBorderIcon />,
        checkedIcon: <StarIcon />,
      },
    },
  },
});
```

Use `MuiMenu2RadioItem.defaultProps` to set the radio item icons.
An `icon` or `checkedIcon` prop on an item replaces only the matching theme value.

Use `slotProps.indicator` to customize the indicator container, or `slots.indicator` to replace it.
Use `slotProps.indicator.render` to change the container element and keep its styles.
A render function receives the Base UI indicator state.
If `slotProps.indicator.children` is neither `null` nor `undefined`, it replaces the icon.
Slot callbacks receive the live checked, disabled, and highlighted state.
A replacement must forward the supplied props and ref, including the state classes in `className`.

Use `MuiMenu2CheckboxItem.styleOverrides.indicator` or `MuiMenu2RadioItem.styleOverrides.indicator` for the container, and `styleOverrides.indicatorIcon` for the icon.
The indicator and the icon have no separate theme keys.
The icon gets the `menu2CheckboxItemClasses.indicatorIcon` or `menu2RadioItemClasses.indicatorIcon` class, and the class from `classes.indicatorIcon`.

### Transitions

`MenuPopup` uses the `Grow` transition, the same as the current Menu.
With the default `transitionDuration="auto"`, the duration depends on the height of the menu.
Pass a different transition component to `slots.transition` on the popup, and its props to `slotProps.transition`:

{{"component": "file://./demos/fade/index.ts"}}

Grow, Fade, and Zoom work with Menu v2.
A custom transition must forward the props and ref of its child, animate that same popup element, and add no DOM wrapper.
The animation must start in time for Base UI to detect it.
Test other transitions before use.

The adapter controls `in`, `appear`, `mountOnEnter`, and `unmountOnExit`.

:::warning
Use `onOpenChangeComplete(open)` on `Menu` for completion, not `onEntered` or `onExited` on the transition.
Base UI controls mounting and can unmount the transition before its completion timer fires.
:::

Set `transitionDuration={0}` to remove the animation.
To animate with CSS, set `slots.transition` to `null`.
The menu surface has `data-starting-style` for its initial style, then removes it to start the enter transition.
It has `data-ending-style` while it leaves:

```jsx
<MenuPopup
  slots={{ transition: null }}
  slotProps={{
    root: {
      sx: {
        transition: 'opacity 150ms',
        '&[data-starting-style], &[data-ending-style]': { opacity: 0 },
      },
    },
  }}
>
  {/* Menu items */}
</MenuPopup>
```

`Grow` and the other Material UI transitions follow [`theme.motion.reducedMotion`](/material-ui/customization/transitions/#reduced-motion).
CSS animations need their own reduced-motion handling.

`data-closed` marks the logical closed state, not the end of the exit transition.
With `keepMounted` on `MenuPopup`, the menu surface and the positioner keep `data-closed` while they are hidden after the transition.
Without it, they unmount.

### Backdrop

A modal menu renders a transparent internal layer inside the portal, behind the menu.
This layer blocks clicks outside the menu, so the first outside click only closes the menu.
It has no slot, class, or theme key.
It is absent when a menu opens on hover or has `modal={false}`, so outside clicks reach the page.

The `backdrop` slot on `MenuPopup` is an optional visual layer below the internal layer.
It renders only when you set `slots.backdrop` or `slotProps.backdrop`, on the component or in the theme `defaultProps`.
By default, it is transparent and lets clicks through, also in a non-modal menu.
To dim the page:

```jsx
<MenuPopup slotProps={{ backdrop: { sx: { bgcolor: 'rgba(0, 0, 0, 0.5)' } } }}>
  {/* Menu items */}
</MenuPopup>
```

Set `slots={{ backdrop: null }}` to remove the visual backdrop, including when the theme configures it.
This removes only the visual layer: a modal menu still blocks outside clicks and locks the page scroll.
Submenus have no backdrop slot.

## Accessibility

Menu v2 follows the [WAI-ARIA menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/).
It handles the trigger, the roles, the keyboard behavior, focus management, and dismissal:

- The trigger gets `aria-haspopup`, `aria-expanded`, and `aria-controls`.
- Opening with a pointer highlights no item. Enter, Space, and ArrowDown highlight the first enabled item; ArrowUp highlights the last enabled item.
- Arrow keys move between items and respect right-to-left text. Home and End move to the first and the last item.
- Typeahead moves the highlight to a matching item without filtering the list. It matches the item text, or the `label` prop if the content isn't plain text.
- Disabled items stay focusable, and screen readers announce them as disabled.
- Escape closes one level at a time and returns focus to the trigger of that level.

The menu takes its accessible name from the trigger.
`aria-label` or `aria-labelledby` on `MenuPopup` or its `render` element replaces it, and an explicit `aria-labelledby` takes precedence over `aria-label`.
Matching attributes on `slotProps.root` take precedence over the top-level ones.

Two things stay your responsibility:

- **Label an icon-only trigger.** Pass `aria-label` to `MenuTrigger` or the supplied element.
- **Keep custom item content readable.** Icons, secondary text, and shortcut hints in an item need sufficient contrast.
