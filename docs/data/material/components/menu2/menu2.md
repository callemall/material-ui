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
Do not put classic Menu and List components, such as `@mui/material/MenuItem`, `Divider`, and `ListSubheader`, inside a Menu v2 menu:

- A classic `MenuItem` inside `MenuPopup` throws an error, also when you pass it to `render`. Menu v2 items also throw an error inside the classic Menu.
- Base UI doesn't register other components, such as `ListItemButton`, as items. Arrow keys and typeahead skip them, and a click on them doesn't close the menu.
- `Divider`, `ListSubheader`, `ListItemIcon`, and `ListItemText` keep their own styles and get no menu spacing or label relationship. Use `MenuSeparator`, `MenuGroup`, `MenuGroupLabel`, `startAdornment`, `endAdornment`, and `inset` instead.

To use another component, such as a router link, pass it to the `render` prop of a part.
See [Render and root slots](#render-and-root-slots).

## Why a new menu component

The current Menu uses Popover and Modal, which can't coordinate nested menus.
See [why Menu v2 is a new component](/material-ui/migration/upgrade-to-menu-v2/#why-its-a-new-component) and [what Menu v2 adds](/material-ui/migration/upgrade-to-menu-v2/#why-you-should-upgrade).

[Base UI](https://base-ui.com/react/components/menu) supplies the behavior, and Material UI supplies the styles and theming.
`@mui/material` includes Base UI, so you don't install or import it separately.
Apps that don't import Menu v2 don't bundle it.

See [Upgrade to Menu v2](/material-ui/migration/upgrade-to-menu-v2/) for the prop mappings and behavior changes.

## Basic menu

Put `MenuTrigger` and `MenuPopup` inside `Menu`.
Pass the trigger element to the required `render` prop of `MenuTrigger`; see [Trigger](#trigger).
Put the items inside `MenuPopup`.

{{"component": "file://./demos/basic/index.ts"}}

Selecting a `MenuItem` closes the menu by default.
Set `closeOnClick={false}` on the item to keep the menu open.
Checkbox, radio, and link items keep the menu open by default.
Set `closeOnClick` on them to close the menu after a selection.

:::warning
A custom trigger component must forward the props and the ref to its element, or the menu doesn't open.
See [Render and root slots](#render-and-root-slots).
Set `nativeButton={false}` on `MenuTrigger` when the supplied element doesn't render a native `<button>`.
:::

## Account menu

To label an icon-only trigger with a `Tooltip`, wrap `MenuTrigger` in the `Tooltip`.
Do not pass the `Tooltip` to `render`: it takes the trigger `id`, so the menu loses its accessible name.
`align="end"` on `MenuPopup` aligns the menu with the end of the trigger.

{{"component": "file://./demos/account/index.ts"}}

## Open a dialog

Render the Dialog outside the menu, and open it from the `onClick` handler of an item.
By default, the item press closes the menu and focuses the trigger before the Dialog opens.
When the Dialog closes, it returns focus to the trigger.

To return focus to the item instead, keep the menu open behind the Dialog.
Set `closeOnClick={false}` on the item.
With Base UI 1.9.0, moving focus into the Dialog can still close the menu in development Strict Mode.
Cancel the `focus-out` request while the Dialog is open:

```jsx
<>
  <Menu
    onOpenChange={(open, details) => {
      if (!open && details.reason === 'focus-out' && dialogOpen) {
        details.cancel();
      }
    }}
  >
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

Without `MenuTrigger`, or when `finalFocus` on `MenuPopup` is `false`, a ref, or a function, the Dialog saves the item as its return target.
If the menu removes or hides the item, focus moves to the page body when the Dialog closes.
To prevent this, set `disableRestoreFocus` on the Dialog, and focus a visible trigger in its `slotProps.transition.onExited` callback.

### Menu inside a dialog

Render the whole `Menu` inside the Dialog in the React tree.
The Dialog focus trap takes focus from a `MenuPopup` outside it, and the menu closes at once.
[Without a trigger](#without-a-trigger), the menu stays open, but the arrow keys don't work and Escape closes the Dialog.

Menu v2 positions popups with `position: absolute`.
A `container` inside a positioned element that clips its overflow, such as the Dialog paper, clips the menu and its submenus.
To let them extend past that element, set `positionMethod="fixed"` on `MenuPopup` and on each `MenuSubmenuPopup`.

With the default portal container, a `MenuPopup` inside a Dialog can stay under `aria-hidden="true"`, so assistive technology ignores it.
This happens to a `keepMounted` popup inside a kept-mounted Dialog, and to an open popup after a nested Dialog closes.
Pass a `container` inside the Dialog and set `positionMethod="fixed"` on each popup level.
For a `keepMounted` popup, you can also leave `keepMounted` off.

## Submenu

Nest a `MenuSubmenu` in the item list.
Put `MenuSubmenuTrigger` and `MenuSubmenuPopup` inside it, with the items inside the popup.
Only `MenuSubmenuTrigger` opens a submenu, and you can wrap it in another component.
Set `disabled` and `label` on `MenuSubmenuTrigger`, because `MenuSubmenu` renders no item.

{{"component": "file://./demos/submenu/index.ts"}}

By default, a submenu opens on mouse hover after 100 ms; a click doesn't bypass this delay.
Set `openOnHover={false}` on `MenuSubmenuTrigger` to open it with a mouse click instead, and use `delay` and `closeDelay` to change the timing.
Touch taps, Enter, Space, and ArrowRight also open it, or ArrowLeft in right-to-left text.
Submenus nest to any depth and flip when they run out of room.

Escape closes the innermost submenu and returns focus to its trigger.
Pass `closeParentOnEsc` to `MenuSubmenu` to close the whole menu.

The arrow is the `indicator` slot of `MenuSubmenuTrigger`, and a `slotProps.indicator.render` function receives the trigger state.
The default arrow points left in right-to-left text, but custom arrow content doesn't mirror.
`slots={{ indicator: null }}` removes the arrow; then keep another visible cue that the item opens a submenu.

## Icon menu

Every item part takes `startAdornment` for an icon and `endAdornment` for a shortcut hint.
The end adornment uses the secondary text color and moves to the end of the item.
Set `inset` on an item without a start adornment to align its label with the other labels.

{{"component": "file://./demos/icon/index.ts"}}

## Checkbox and radio items

`MenuCheckboxItem` renders `role="menuitemcheckbox"` with its own indicator.
For a single choice in a set, put `MenuRadioItem` components with a `value` in a `MenuRadioGroup`.
For the `closeOnClick` default, see [Basic menu](#basic-menu).

{{"component": "file://./demos/checkbox-radio/index.ts"}}

Read the new value from the first callback argument: `onCheckedChange(checked, eventDetails)` or `onValueChange(value, eventDetails)`.
Use `checked` or `defaultChecked` on a checkbox item, and `value` or `defaultValue` on a radio group.
`eventDetails.event` is a native event, not a React synthetic event, and its target can be a descendant of the item.
To change the icons, see [Checkbox and radio indicators](#checkbox-and-radio-indicators).

## Composed menu

The parts compose freely: checkbox items with shortcut hints, a submenu with a radio group, icon items, and a disabled item.

{{"component": "file://./demos/composed/index.ts"}}

## Grouped menu

`MenuGroup` and `MenuGroupLabel` label a set of related items.
The group refers to its label with `aria-labelledby`.
Use `MenuSeparator` between groups.

{{"component": "file://./demos/grouped/index.ts"}}

## Link items

`MenuLinkItem` renders a real `<a role="menuitem">`, so middle-click, right-click, and keyboard activation behave like a link.

{{"component": "file://./demos/link-items/index.ts"}}

If the theme sets a [global link](/material-ui/integrations/routing/#global-theme-link), `MenuLinkItem` uses it for `href`, as `Button` does.
For a router link on one item, pass it to `render`.
The router link must render an anchor and forward the props, the ref, and the children to it; see [Render and root slots](#render-and-root-slots).
Set `closeOnClick` to close the menu with client-side routing:

```jsx
<MenuLinkItem render={<RouterLink to="/projects" />} closeOnClick>
  Projects
</MenuLinkItem>
```

A render function receives the anchor props and the item state.

:::warning
Unlike a classic `MenuItem` with `href`, `MenuLinkItem` doesn't support `disabled`, and it has no direct replacement.
:::

## Positioned menu

`MenuPopup` uses the `MenuTrigger` element as its anchor, unless you set `anchor`.
Its `side` and `align` props place the menu relative to the anchor, and `sideOffset` and `alignOffset` move it.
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
With React 17 and Base UI 1.9.0, give each hover trigger a stable, unique `id`.
Use `delay` and `closeDelay` to change the timing.
To open all menus on hover, set `openOnHover` in `MuiMenu2Trigger.defaultProps`.

{{"component": "file://./demos/hover/index.ts"}}

A menu that opens on hover isn't [modal](#backdrop), so the rest of the page stays interactive.

## Controlled menu

Pass `open` and `onOpenChange` to `Menu` to control the open state.
Keep `MenuTrigger` to connect the button to the popup and preserve keyboard navigation.

{{"component": "file://./demos/controlled/index.ts"}}

### Keep the menu open

`onOpenChange(open, eventDetails)` reports each open and close, with the reason in `eventDetails.reason`.
Call `eventDetails.cancel()` to prevent the change, for example a close on an outside press.
This works for controlled and uncontrolled menus:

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

On a modal menu, the internal click layer covers the trigger, so a second trigger click reports `outside-press`, not `trigger-press`.
The example above also keeps the menu open on that click.
In logic that runs only on close, check the `open` argument and both reasons.

### Without a trigger

Use `MenuTrigger` for the button that opens the menu. It can be anywhere inside the same `Menu` in the React tree, not only next to `MenuPopup`.
If you can't use a trigger, control the open state with `open` on `Menu`.
Pass `anchor` to `MenuPopup` to set its position, as with `anchorEl` in the classic Menu.
Then connect the element to the popup yourself:

- Add `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls` to the element. Set the matching `id` on `MenuPopup`.
- Give `MenuPopup` an accessible name with `aria-label` or `aria-labelledby`.
- Pass `finalFocus` to `MenuPopup` to return focus to the element when the menu closes. Otherwise, focus can move to an unrelated element. `finalFocus` doesn't move focus from an element outside the menu, for example from a field in a Dialog that an item opens.

```jsx
const buttonRef = React.useRef(null);
const [open, setOpen] = React.useState(false);

<Button
  ref={buttonRef}
  aria-haspopup="menu"
  aria-expanded={open}
  aria-controls={open ? 'actions-menu' : undefined}
  onClick={() => setOpen(true)}
>
  Actions
</Button>
<Menu open={open} onOpenChange={setOpen}>
  <MenuPopup
    id="actions-menu"
    anchor={buttonRef}
    aria-label="Actions"
    finalFocus={buttonRef}
  >
    <MenuItem>Rename</MenuItem>
  </MenuPopup>
</Menu>
```

If the external button only uses `onClick` to open the menu, Enter focuses the menu container, not the first item.
ArrowDown and ArrowUp don't open the menu.
Without `MenuTrigger`, pressing Tab can move focus out of the menu without closing it.
`finalFocus` doesn't change this behavior: it only controls where focus goes when the menu closes.

## Max height menu

The menu height is the smaller of the viewport height minus 96px and the space available at the anchor (`--available-height`), and its content scrolls.
For a smaller limit, use `min(320px, var(--available-height))` in the `sx` prop of `MenuPopup`, so the menu stays within short screens.

The `--Menu2-listPadding` CSS variable on `MenuPopup` sets the padding above and below the items, and the scroll inset. The default is 8px.
Set it to `0px` to remove the padding.
Press End, then Home in this example. The 16px padding stays visible at both ends.

{{"component": "file://./demos/long/index.ts"}}

The `sx` prop of `MenuPopup` sets `--Menu2-listPadding` only for that popup.
To also set it for the submenus, use `slotProps.portal.sx` on `MenuPopup`, or `MuiMenu2Popup.styleOverrides.root` for all menus.

The default `alignOffset` of `MenuSubmenuPopup` is `-8`, so a submenu starts 8px above its trigger.
This cancels the default padding, and the first submenu item aligns with the trigger.
If you change the submenu padding, set `alignOffset` to the negative padding, for example `-16` for `16px` or `0` for `0px`.
Set it on each `MenuSubmenuPopup`, or in `MuiMenu2SubmenuPopup.defaultProps`.

## Customization

Style the popup and items with `sx`, slots, or the `MuiMenu2*` theme keys.
See the [theme components](/material-ui/customization/theme-components/) guide for `defaultProps` and `styleOverrides`, and the [popup API reference](/material-ui/api/menu-2-popup/) for the slots and CSS classes.

### Slots

`Menu` and `MenuSubmenu` own the state and behavior and render no element, so they have no slots, DOM ref, or `sx` prop.

On `MenuPopup` and `MenuSubmenuPopup`, `ref`, `className`, `style`, `sx`, event handlers, and HTML attributes target the menu surface.
The surface is the Paper with `role="menu"`, which is the `root` slot.
The other popup slots are:

- `positioner`: the positioned element. Set positioning props, such as `side` and `align`, on the popup.
- `portal`: the stacking layer.
- `list`: a presentational `div` around the items.
- `transition`: the animation of the surface; see [Transitions](#transitions).
- `backdrop` (`MenuPopup` only): an optional visual layer; see [Backdrop](#backdrop).

The portal uses `theme.zIndex.modal`, so the menu, its click layer, and its backdrop stay above other content, including Dialog.
Submenus stay within the root menu stacking context, so set `slotProps.portal.sx.zIndex` on `MenuPopup` to change the stacking level of the whole menu.

:::warning
A replacement `slots.portal` must provide its own stacking and closed-state styles.
To change the element and keep these styles, use `slotProps.portal.render`.
With `keepMounted`, the default portal hides after the exit transition, when its positioner becomes hidden.
:::

This demo wraps `MenuPopup` in `styled()` to set defaults, style the surface directly, and style items through their class selectors:

{{"component": "file://./demos/customized/index.ts"}}

### Trigger

`MenuTrigger` merges its behavior into the element that you pass to its required `render` prop.
`render` also accepts a function that receives the props and the trigger state, `open` and `disabled`.
Trigger props, event handlers, and the ref belong on `MenuTrigger` or the supplied element, not on `Menu`.
Style that element directly, or use a scoped state selector such as `.MuiMenu2Trigger-root.Mui-open`.

This example uses `open` to rotate an arrow when the menu opens.
TypeScript infers the props and state types; no separate open state is needed.
The arrow transition follows [the reduced-motion setting](/material-ui/customization/transitions/#reduced-motion).

{{"component": "file://./demos/trigger-state/index.ts"}}

:::warning
While a menu or submenu is open, Base UI renders hidden `span` elements next to its trigger for tab order and accessibility.
The focus guards among them have a `data-base-ui-focus-guard` attribute.
Sibling and child-position selectors (`+`, `~`, `:last-child`) near a trigger can match these elements, so style each part directly.
The focus guards use fixed positioning, so they add no flex or grid gap.
:::

### Render and root slots

Items (including submenu triggers), groups, labels, separators, and popups support two levels of replacement:

- **`render`** changes the root element or composes another component while keeping Material styles, theme overrides, and `sx` processing. Items also keep their ripple.
- **`slots.root`** replaces the entire styled root and takes precedence over `render`. It receives utility classes, Base UI behavior props, data attributes, and children, but no Material styles, theme styles, ripple, or `sx` processing. Add these features in the replacement if needed.

Use `slotProps.root` for root attributes, a ref, and `sx`.
Root attributes can also go on the component or on the render element.

The popup `portal`, `positioner`, `backdrop`, and `list` slots and the item `indicator` slots take `render` in their slot props.
It changes the slot element and keeps the slot styles, and `slots.<slot>` takes precedence over it.
For `aria-owns`, the menu reads the portal `id` from `slotProps.portal.id` or a render element, not from a render function.

With `render` or `slots.root`, forward the supplied props, ref, and children to the root element.
Otherwise, the behavior, the label associations, the indicators, and the item ripple break.
The same rule applies to these elements:

- The `MenuTrigger` element and the element that a trigger render function returns, as for [Tooltip](/material-ui/react-tooltip/) children. Otherwise, the menu doesn't open.
- The popup `render` element, which is the menu surface. Also forward `style`, so that the transition works.
- A replacement `portal`, `positioner`, `backdrop`, `list`, or `indicator` slot, including the state classes in `className`.
- A custom link item root, which must also render an anchor.

A component that replaces the `root`, `portal`, `positioner`, `backdrop`, `list`, or `indicator` slot also receives the owner state in an `ownerState` prop.
Remove it before you spread the props on a DOM element:

```jsx
const CustomRoot = React.forwardRef(({ ownerState, ...props }, ref) => (
  <div ref={ref} {...props} />
));
```

Put item content in the item children.
With `render`, forward `props.children` to keep the ripple and the indicators; children on the render element replace them.
A `slots.root` replacement also receives the item content and the indicator as children.

A `render` function receives the props and the Base UI state of its part.
`slotProps` callbacks and theme callbacks, such as `styleOverrides` and `variants`, receive the owner state.
On items, the owner state contains the props and the live Base UI state, such as `highlighted`.
On popups, it contains only the props, with the requested `side` and `align`, not the values after a collision flip.
Material props, such as `inset`, are only in the owner state.

### Item

`MenuItem` renders a styled `<div>` by default.
The item root is a flex row, so each child of the item is a separate flex item.
Wrap a label that mixes text and elements, such as `Open in <b>new tab</b>`, in one element, such as a `<span>`.
Otherwise, the space before the element disappears, and a long label wraps in columns.
A render function receives props and the Base UI item state: `highlighted` and `disabled`.
Checkbox and radio items also have `checked`, and submenu triggers have `open`.
The `open` state becomes `false` when closing starts, also while the exit animation runs.

To describe an item, wrap its root element in a Tooltip through a `render` function, and forward the props:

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

Disabled items get no pointer events, so a Tooltip on a disabled item opens on keyboard focus only.

Items, checkbox and radio items, and submenu triggers infer `nativeButton` from a host element, such as `render={<button />}` or `slots={{ root: 'button' }}`.
For a custom component or a render function that returns a native button, set `nativeButton`.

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

To customize the indicators, see [Checkbox and radio indicators](#checkbox-and-radio-indicators).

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

`MuiMenu2Popup.styleOverrides` also applies to the matching submenu popup slots.
`MuiMenu2Item.styleOverrides` applies to the default styled item roots, including link, checkbox, and radio items and submenu triggers.
It also applies to their `startAdornment` and `endAdornment` slots.
The `divider` and `gutters` overrides apply when the corresponding state matches.
To style inset items, use a variant with `props: { inset: true }`.
Theme variants are shared too; popup variants apply only to the `root` slot.

Component-specific styles apply after shared styles, with `sx` last; CSS specificity still applies.
Utility classes stay component-specific, and the theme keys **don't share `defaultProps`**.
`MuiMenu2`, `MuiMenu2Submenu`, and `MuiMenu2Trigger` take `defaultProps` only.

Use `styleOverrides.startAdornment` to change the color or the column width of the start adornment.
Inset group labels, inset separators, and the checkbox and radio indicators use fixed offsets for the default 36px column, so change these offsets too.

To change the background of the highlighted item for both keyboard and pointer navigation, target `[data-highlighted]` in `MuiMenu2Item.styleOverrides.root`.
This selector overrides the default focus and hover backgrounds.
Use `.Mui-focusVisible` for the keyboard focus indicator only.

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

The `portal` and `list` slots and the submenu arrow have no automatic state attributes.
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
A render function receives the Base UI indicator state: `checked`, `disabled`, `highlighted`, and `transitionStatus`.
If `slotProps.indicator.children` is neither `null` nor `undefined`, it replaces the icon.

Use `MuiMenu2CheckboxItem.styleOverrides.indicator` or `MuiMenu2RadioItem.styleOverrides.indicator` for the container, and `styleOverrides.indicatorIcon` for the icon.
The icon gets the `menu2CheckboxItemClasses.indicatorIcon` or `menu2RadioItemClasses.indicatorIcon` class, and the class from `classes.indicatorIcon`.
The default checked color uses a `[data-checked]` selector, so a plain `color` or a variant that matches `checked` doesn't change it.
To change the checked color, set `color` in a `'&[data-checked]'` selector, in `styleOverrides.indicator` or in `slotProps.indicator.sx`.

### Transitions

`MenuPopup` uses the `Grow` transition, the same as the current Menu.
With the default `transitionDuration="auto"`, the duration depends on the height of the menu.
Only a transition that supports `auto`, such as `Grow`, uses this duration; other transitions use their own default.
A `timeout` in `slotProps.transition` takes precedence over `transitionDuration`.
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
To animate with CSS, set `slots.transition` to `null`; `transitionDuration` then has no effect.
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

`modal` on `Menu` defaults to `true`.
A modal menu locks the page scroll and renders a transparent internal layer inside the portal, behind the menu.
This layer blocks clicks outside the menu, so the first outside click only closes the menu.
It has no slot, class, or theme key.
Menus that open on hover aren't modal, and `modal={false}` removes the scroll lock and the layer, so outside clicks reach the page.
To keep the menu open on an outside press, see [Keep the menu open](#keep-the-menu-open).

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

Menu v2 uses the Modal scroll lock, so a menu and a Dialog on one page share one lock.
It always locks the document body, also when you set `container`.

## Accessibility

Menu v2 follows the [WAI-ARIA menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/).
It handles the trigger, the roles, the keyboard behavior, focus management, and dismissal:

- The trigger gets `aria-haspopup`, `aria-expanded`, and `aria-controls`.
- Opening with a pointer highlights no item. Enter, Space, and ArrowDown highlight the first enabled item; ArrowUp highlights the last enabled item.
- Arrow keys move between items and respect right-to-left text. Home and End move to the first and the last item.
- Typeahead moves the highlight to a matching item at each level, without filtering the list. It matches the `label` prop if set. Otherwise, it matches plain string children without their icons or shortcuts, or the rendered text for other content.
- Disabled items stay focusable with the arrow keys, and screen readers announce them as disabled. Users can't activate them.
- Escape closes one level at a time and returns focus to the trigger of that level.
- With `MenuTrigger`, Tab closes the menu and moves focus to the next element. Shift+Tab closes it and returns focus to the trigger. [Without a trigger](#without-a-trigger), Tab can leave the menu open.

The menu takes its accessible name from the trigger.
`aria-label` or `aria-labelledby` on `MenuPopup` or its `render` element replaces it, and an explicit `aria-labelledby` takes precedence over `aria-label`.
Matching attributes on `slotProps.root` take precedence over the top-level ones.

Two things stay your responsibility:

- **Label an icon-only trigger.** Pass `aria-label` to `MenuTrigger` or the supplied element.
- **Keep custom item content readable.** Icons, secondary text, and shortcut hints in an item need sufficient contrast.
