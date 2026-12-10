# Upgrade to Menu v2

<p class="description">Move a menu from the Menu component to Menu v2: what to change, what behaves differently, and why.</p>

## Menu v2 status

Menu v2 is an [unstable component](/material-ui/react-menu2/), so its API can change in a minor release.
The current Menu isn't deprecated or changed.
You can adopt Menu v2 one menu at a time.

## Why you should upgrade

Menu v2 adds:

- **Submenus** at any nesting depth, with correct keyboard, hover, and ARIA behavior.
  This was [one of the most requested Menu features since 2018](https://github.com/mui/material-ui/issues/11723), and the current Menu can't support it.
- **Checkbox and radio items** with the correct roles, `aria-checked`, and built-in indicators.
- **Groups with labels**, connected with `aria-labelledby`.
- **A trigger component** that sets `aria-haspopup`, `aria-expanded`, and `aria-controls`, so there's no anchor state to manage.
- **Collision-aware positioning** that flips and follows the anchor automatically.
- **Accessibility fixes** that the current Menu can't make without breaking existing behavior.
  See [Behavior changes](#behavior-changes).

### Why it's a new component

Menu uses `Popover` and `Modal`, which cannot coordinate nested menus:

1. **Backdrop.** Each menu renders a full-screen backdrop that captures clicks.
   The submenu backdrop covers its parent, so a click on the parent closes the child.
2. **`aria-hidden`.** `ModalManager` applies it to everything except the topmost modal, so an open submenu hides its parent from screen readers.
3. **Keys.** ArrowRight and ArrowLeft do nothing in a vertical list, and there's no hook to open a submenu.
4. **Focus.** Each modal has its own focus trap, and the traps don't coordinate when a submenu closes.
5. **Collision.** `Popover` doesn't flip, so the edge of the screen clips a submenu that opens near it.
6. **State.** Each `MenuList` keeps its own keyboard state, and nested lists share none of it.

A fix in place means a rewrite of `Menu`, `MenuList`, `MenuItem`, `Popover`, `Modal`, `ModalManager`, and `FocusTrap`.
It also replaces two models that `Dialog` and every `Popover` depend on: backdrop dismissal and per-modal focus traps.
Three attempts along those lines closed without a merge ([#14700](https://github.com/mui/material-ui/pull/14700), [#20591](https://github.com/mui/material-ui/pull/20591), [#37570](https://github.com/mui/material-ui/pull/37570)).

Menu v2 uses [Base UI](https://base-ui.com/react/components/menu) for this behavior.
To learn how `@mui/material` includes Base UI, see [Why a new menu component](/material-ui/react-menu2/#why-a-new-menu-component).

## How to upgrade

:::warning
Build each menu only from [Menu v2 parts](/material-ui/react-menu2/#introduction).
Classic Menu and List components, such as `@mui/material/MenuItem`, `Divider`, and `ListSubheader`, don't work as menu parts: a classic `MenuItem` throws an error.
To use another component, such as a router link, pass it to the `render` prop of a part.
:::

### Static menu lists

For always-visible lists, such as [Menu List composition](/material-ui/react-menu/#composition-with-menu-list), keep `@mui/material/MenuList` and `@mui/material/MenuItem`.
Menu v2 has no standalone list component.

To change a static list into a popup, put `MenuTrigger` and `MenuPopup` inside `Menu`.
`MenuPopup` replaces the `Paper` and `MenuList` wrapper.
Then migrate the items, as [Update the items](#6-update-the-items) describes.
Without `MenuTrigger`, Menu v2 is still a popup: `MenuPopup` always renders a positioned popup in a portal.

### Context menus

Menu v2 doesn't support context menus; for them, keep the classic Menu, as in its [context menu demo](/material-ui/react-menu/#context-menu).

### 1. Update the imports

Each part is the default export of its own subpath:

```diff
-import Menu from '@mui/material/Menu';
-import MenuItem from '@mui/material/MenuItem';
+import Menu from '@mui/material/Unstable_Menu2';
+import MenuTrigger from '@mui/material/Unstable_Menu2Trigger';
+import MenuPopup from '@mui/material/Unstable_Menu2Popup';
+import MenuItem from '@mui/material/Unstable_Menu2Item';
```

Other parts follow the `@mui/material/Unstable_Menu2<Part>` pattern, such as `Unstable_Menu2Separator`.
The examples use [local names](/material-ui/react-menu2/#introduction) without `2`: `MenuItem` is `Unstable_Menu2Item`, not `@mui/material/MenuItem`.

### 2. Replace the anchor state with a trigger

`Menu` owns state and behavior, `MenuTrigger` connects the button, and `MenuPopup` contains the items.
The anchor state and ARIA wiring go away.

After, with Menu v2:

```jsx
<Menu>
  <MenuTrigger render={<Button>Dashboard</Button>} />
  <MenuPopup>
    <MenuItem>Profile</MenuItem>
  </MenuPopup>
</Menu>
```

Before, with Menu:

```jsx
const [anchorEl, setAnchorEl] = React.useState(null);
const open = Boolean(anchorEl);

<Button
  id="basic-button"
  aria-controls={open ? 'basic-menu' : undefined}
  aria-haspopup="true"
  aria-expanded={open}
  onClick={(event) => setAnchorEl(event.currentTarget)}
>
  Dashboard
</Button>
<Menu
  id="basic-menu"
  anchorEl={anchorEl}
  open={open}
  onClose={() => setAnchorEl(null)}
  slotProps={{ list: { 'aria-labelledby': 'basic-button' } }}
>
  <MenuItem onClick={() => setAnchorEl(null)}>Profile</MenuItem>
</Menu>
```

A press on a `MenuItem` closes the menu by default, so its `onClick={handleClose}` is no longer necessary.
For the `closeOnClick` defaults, see [Basic menu](/material-ui/react-menu2/#basic-menu).

Pass your component to the required `render` prop of `MenuTrigger` to add the trigger behavior:

```jsx
<MenuTrigger
  render={
    <IconButton aria-label="More actions">
      <MoreVertIcon />
    </IconButton>
  }
/>
```

- A wrapper component must forward props and ref to its element, the same as with `Tooltip`, or the menu doesn't open.
- Set `nativeButton={false}` on `MenuTrigger` when the element doesn't render a native `<button>`.
- Use `MenuSubmenuTrigger` to open a submenu, not a button.
  See [Submenu](/material-ui/react-menu2/#submenu).

For the other trigger props and styles, see [Trigger](/material-ui/react-menu2/#trigger).

To control the open state, keep `MenuTrigger` and pass `open` and `onOpenChange` to `Menu`.
See [Controlled menu](/material-ui/react-menu2/#controlled-menu).
To keep the `anchorEl` pattern, omit `MenuTrigger` and pass `anchor` to `MenuPopup`.
See [Without a trigger](/material-ui/react-menu2/#without-a-trigger).
If the anchor is inside a Dialog, render the menu inside the Dialog too.
A classic Menu works outside the Dialog, but Menu v2 doesn't; see [Menu inside a dialog](/material-ui/react-menu2/#menu-inside-a-dialog).

### 3. Update the open and close props

`onOpenChange` replaces `onClose`, and `open` becomes optional:

```diff
-<Menu open={open} onClose={handleClose}>
+<Menu open={open} onOpenChange={handleOpenChange}>
```

- Use `defaultOpen` for an uncontrolled menu.
- `onClose(event, reason)` becomes `onOpenChange(open, eventDetails)`.
  It fires when the menu opens and when it closes.
  Call `eventDetails.cancel()` to prevent the change.

Update any checks of the close reason:

| Menu `onClose` reason                                  | Menu v2 `eventDetails.reason` |
| :----------------------------------------------------- | :---------------------------- |
| `escapeKeyDown`                                        | `escape-key`                  |
| `backdropClick`                                        | `outside-press`               |
| `tabKeyDown`                                           | `focus-out`                   |
| No reason; an item's `onClick` handler closed the menu | `item-press`                  |

Tab, Shift+Tab, and other focus changes can report `focus-out`.
For Tab, `eventDetails.event` is a native `FocusEvent`; for Shift+Tab, it is a native `KeyboardEvent`.

A trigger click that opens the menu reports `trigger-press`.
On a modal menu, a second trigger click reports `outside-press`, like `backdropClick` in Menu; see [Keep the menu open](/material-ui/react-menu2/#keep-the-menu-open).

### 4. Update the positioning props

`side` and `align` on `MenuPopup`, with offsets, replace `anchorOrigin` and `transformOrigin`:

```diff
-<Menu
-  anchorEl={anchorEl}
-  anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
-  transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
->
+<MenuPopup side="top" align="end">
```

- `anchorEl` becomes `anchor`.
  It also accepts refs and virtual elements.
  Without `anchor`, `MenuPopup` uses the `MenuTrigger` element; see [Positioned menu](/material-ui/react-menu2/#positioned-menu).
- `anchorOrigin` and `transformOrigin` become `side`, `align`, `sideOffset`, and `alignOffset`.
  The defaults are `side="bottom"` and `align="start"`.
- `anchorReference="anchorPosition"` with `anchorPosition` becomes `anchor={virtualElement}`.
  Give the virtual element the position that you want.
  For context menus, see [Context menus](#context-menus).
- `anchorReference="none"` has no direct equivalent.
  Pass a virtual `anchor` at the position that you want.
- `marginThreshold` (default 16) becomes `collisionPadding` on `MenuPopup` (default 5).
- `action.updatePosition()` has no equivalent, because the position updates automatically.
  Use `disableAnchorTracking` to stop tracking layout shifts.
  `actionsRef` on `Menu` provides `close()` and `unmount()`.
- `collisionBoundary`, `sticky`, `collisionAvoidance`, and `positionMethod` are new props.

Common origin pairs map to these values in left-to-right text:

<table>
  <thead>
    <tr>
      <th colspan="2" style="text-align:left">Menu</th>
      <th style="text-align:left">Menu v2</th>
    </tr>
    <tr>
      <th style="text-align:left"><code>anchorOrigin</code></th>
      <th style="text-align:left"><code>transformOrigin</code></th>
      <th style="text-align:left"><code>side</code> and <code>align</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>bottom, left</td>
      <td>top, left</td>
      <td><code>side="bottom" align="start"</code></td>
    </tr>
    <tr>
      <td>bottom, center</td>
      <td>top, center</td>
      <td><code>side="bottom" align="center"</code></td>
    </tr>
    <tr>
      <td>bottom, right</td>
      <td>top, right</td>
      <td><code>side="bottom" align="end"</code></td>
    </tr>
    <tr>
      <td>top, left</td>
      <td>bottom, left</td>
      <td><code>side="top" align="start"</code></td>
    </tr>
    <tr>
      <td>top, right</td>
      <td>bottom, right</td>
      <td><code>side="top" align="end"</code></td>
    </tr>
    <tr>
      <td>top, right</td>
      <td>top, left</td>
      <td><code>side="right" align="start"</code></td>
    </tr>
    <tr>
      <td>top, left</td>
      <td>top, left</td>
      <td><code>side="bottom" align="start"</code> with a negative <code>sideOffset</code>. See "Place the menu over its trigger" below.</td>
    </tr>
  </tbody>
</table>

For right-to-left text, see [Positioned menu](/material-ui/react-menu2/#positioned-menu).

#### Place the menu over its trigger

The classic [Positioned menu](/material-ui/react-menu/#positioned-menu) demo sets both origins to `top` / `left`, so the menu covers its trigger.
Use the anchor height to move Menu v2 up by the same distance:

```jsx
<Menu>
  <MenuTrigger render={<Button>Options</Button>} />
  <MenuPopup side="bottom" align="start" sideOffset={({ anchor }) => -anchor.height}>
    <MenuItem>Profile</MenuItem>
  </MenuPopup>
</Menu>
```

This matches the resting position in left-to-right text, not the animation origin.
Use `align="end"` in right-to-left text to keep physical left alignment.
Collision avoidance can still move the popup near the viewport edges.

### 5. Check the transition

Move the transition props to `MenuPopup`.
They keep their names and defaults, such as the `Grow` transition and `transitionDuration="auto"`, except these props:

- `slotProps.transition.onEntered` and `onExited` become `onOpenChangeComplete(open)` on `Menu`.
  It fires after the animation, with `true` after the menu opens and `false` after it closes.
- `onTransitionExited` becomes `onOpenChangeComplete(false)`.
- `onTransitionEnter` becomes a start callback of the transition, such as `slotProps.transition.onEnter`.
- `closeAfterTransition` has no equivalent: a modal Menu v2 releases the scroll lock when the menu starts to close.
- `slotProps.transition` no longer sets `in`, `appear`, `mountOnEnter`, or `unmountOnExit`, because Base UI controls them.

To animate with CSS, set `slots.transition` to `null` and use the `data-starting-style` and `data-ending-style` attributes; see [Transitions](/material-ui/react-menu2/#transitions).

### 6. Update the items

Replace each classic component in the menu with a Menu v2 part or prop:

- `<Divider />` between items becomes `MenuSeparator`.
- `ListSubheader` becomes `MenuGroup` with `MenuGroupLabel`, which adds `aria-labelledby`.
  This also applies to the `subheader` prop of `MenuList`.
  The label isn't sticky, so remove `disableSticky`.
- Items with `href`, `LinkComponent`, or `component="a"` become `MenuLinkItem`, which renders a real `<a role="menuitem">`.
  For a router link, use `render={<RouterLink to="/profile" />}`; see [Link items](/material-ui/react-menu2/#link-items).
- Items with `role="menuitemcheckbox"` become `MenuCheckboxItem`.
  Its `checked` or `defaultChecked` prop replaces `selected`.
- Items with `role="menuitemradio"` become `MenuRadioItem` inside a `MenuRadioGroup`.
  Give each item a `value`, and set the current value with `value` or `defaultValue` on the group.

For the `onCheckedChange` and `onValueChange` callbacks, see [Checkbox and radio items](/material-ui/react-menu2/#checkbox-and-radio-items).
For the label and separator props, see [Labels and separators](/material-ui/react-menu2/#labels-and-separators).

All item parts, groups, labels, separators, and popups take an optional `render` prop instead of `component`.
Put custom component props on the supplied element:

```diff
-<MenuItem component="li">File</MenuItem>
+<MenuItem render={<li />}>File</MenuItem>
```

No part or slot takes `component`.
To customize the parts, see [Render and root slots](/material-ui/react-menu2/#render-and-root-slots), [Item](/material-ui/react-menu2/#item), and [Groups](/material-ui/react-menu2/#groups).

These item props work as before:

- `disableGutters` and `divider` are unchanged.
- `disabled` is unchanged on supported item parts, but disabled items now stay focusable.
  See [Behavior changes](#behavior-changes).
  `MenuLinkItem` doesn't support this prop; see [Link items](/material-ui/react-menu2/#link-items).
- `disableRipple` still controls ripple on the default `ButtonBase` root.
  When you don't set it, the `MuiButtonBase` theme defaults apply.

These `MenuList` props move or change:

- `MenuList.disableListWrap` becomes `loopFocus` on `Menu` (default `true`), with the value inverted.
- To replace `MenuList.disablePadding`, set `sx={{ '--Menu2-listPadding': '0px' }}` on `MenuPopup`; see [Max height menu](/material-ui/react-menu2/#max-height-menu).
- `slotProps.list.component` becomes `slotProps.list.render`, for example `render: <section />`.
- Naming attributes on `slotProps.list` move to `MenuPopup`.
  See [Move popup props to MenuPopup](#8-move-popup-props-to-menupopup).

[Check the removed props](#9-check-the-removed-props) lists the removed item and `MenuList` props, such as `selected`.

Move icons and shortcut hints to the item props:

```diff
-<MenuItem>
-  <ListItemIcon>
-    <ContentCut fontSize="small" />
-  </ListItemIcon>
-  <ListItemText>Cut</ListItemText>
-  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
-    ⌘X
-  </Typography>
-</MenuItem>
+<MenuItem startAdornment={<ContentCut fontSize="small" />} endAdornment="⌘X">
+  Cut
+</MenuItem>
```

`<ListItemText inset>` becomes `inset` on the item.
Don't keep `ListItemIcon` and `ListItemText` as item children.
They keep their List styles: `ListItemText` adds vertical margins, and `ListItemText inset` adds a 56px left padding.
Without `ListItemText`, each child of the item is a separate flex item.
Wrap a label that mixes text and elements, such as `Open in <b>new tab</b>`, in one element, such as a `<span>`, to keep its spaces and its line wrapping.

For a radio item with an existing icon, pass it to `icon` instead of `startAdornment` to keep a single leading column.
Use a distinct `checkedIcon`, so that color isn't the only cue for the current choice:

```jsx
<MenuRadioGroup defaultValue="list">
  <MenuRadioItem value="list" icon={<ViewList />} checkedIcon={<Check />}>
    List view
  </MenuRadioItem>
  <MenuRadioItem value="grid" icon={<GridView />} checkedIcon={<Check />}>
    Grid view
  </MenuRadioItem>
</MenuRadioGroup>
```

### 7. Update the theme keys

Copy menu styles from `MuiMenu` to `MuiMenu2Popup`, and item styles from `MuiMenuItem` to `MuiMenu2Item`.
Keep the `MuiMenu` and `MuiMenuItem` keys while the app uses `Select`, `TablePagination`, or a classic `Menu`, because `Select` and `TablePagination` still render the classic Menu.
The `paper` slot is now the `root` slot:

```diff
 const theme = createTheme({
   components: {
     MuiMenu: {
       styleOverrides: { paper: { borderRadius: 12 } },
     },
     MuiMenuItem: {
       styleOverrides: { root: { fontWeight: 500 } },
     },
+    MuiMenu2Popup: {
+      styleOverrides: { root: { borderRadius: 12 } },
+    },
+    MuiMenu2Item: {
+      styleOverrides: { root: { fontWeight: 500 } },
+    },
   },
 });
```

The classic Menu renders `Popover`, so `MuiPopover` styles and default props also reach it.
Menu v2 doesn't render `Popover`.
Copy `MuiPopover.styleOverrides.paper` to the `root` slot and `MuiPopover.styleOverrides.root` to the `portal` slot of `MuiMenu2Popup`.
These styles also reach the submenu popups.
Move the supported `MuiPopover.defaultProps` entries, such as `elevation`, to `MuiMenu2Popup.defaultProps` and `MuiMenu2SubmenuPopup.defaultProps`.

The CSS classes use the same component names as the theme keys:

| Menu class       | Menu v2 class           | Submenu class                  |
| :--------------- | :---------------------- | :----------------------------- |
| `.MuiMenu-root`  | `.MuiMenu2Popup-portal` | `.MuiMenu2SubmenuPopup-portal` |
| `.MuiMenu-paper` | `.MuiMenu2Popup-root`   | `.MuiMenu2SubmenuPopup-root`   |
| `.MuiMenu-list`  | `.MuiMenu2Popup-list`   | `.MuiMenu2SubmenuPopup-list`   |

For example, use `& .MuiMenu2Popup-list` for Menu v2 where you use `& .MuiMenu-list` for the classic Menu.
The `menu2PopupClasses` and `menu2SubmenuPopupClasses` exports provide these class names from `@mui/material/Unstable_Menu2Popup` and `@mui/material/Unstable_Menu2SubmenuPopup`.

Menu v2 renders no List components.
The popup list, the start adornments, the indicators, and the group labels are plain styled elements.
`MuiList`, `MuiListItemIcon`, and `MuiListSubheader` theme styles, default props, and class selectors don't apply to them, so copy these styles:

- `MuiList` styles go to `MuiMenu2Popup.styleOverrides.list`.
  To replace a global `disablePadding` default, set `'--Menu2-listPadding': '0px'` in `MuiMenu2Popup.styleOverrides.root`.
  For submenus, also set `alignOffset: 0` in `MuiMenu2SubmenuPopup.defaultProps`; see [Max height menu](/material-ui/react-menu2/#max-height-menu).
- `MuiListItemIcon` styles go to `MuiMenu2Item.styleOverrides.startAdornment`, and to `styleOverrides.indicator` on `MuiMenu2CheckboxItem` and `MuiMenu2RadioItem`.
  Also move the styles of `.MuiListItemIcon-root` selectors in the item styles that you copy from `MuiMenuItem`.
- `MuiListSubheader` styles go to `MuiMenu2GroupLabel.styleOverrides.root`, and the `color`, `disableGutters`, and `inset` defaults go to `MuiMenu2GroupLabel.defaultProps`.
  Replace the `.MuiListSubheader-*` selectors with `.MuiMenu2GroupLabel-root`.
  The group label has no state classes, so use `variants` with the matching props for state styles.
  For example, use `props: { inset: true }` for the `inset` style key, `props: { disableGutters: false }` for `gutters`, and `props: { color: 'primary' }` for `colorPrimary`.

Move each `MuiMenu.defaultProps` entry to the key of the part that takes the Menu v2 prop, for example `side` and `align` to `MuiMenu2Popup`, and `modal` to `MuiMenu2`.
For the other `MuiMenu2*` keys and the order of the shared styles, see [Shared theme styles](/material-ui/react-menu2/#shared-theme-styles).

Copy item `variants` from `MuiMenuItem` to `MuiMenu2Item` with the `styleOverrides`.
Variants that match `selected` no longer apply; see [Check the removed props](#9-check-the-removed-props).

`MuiMenu2Popup` variants style only the menu surface, which is the `root` slot.
They don't style the portal that replaces `.MuiMenu-root`.
If a `MuiMenu` variant uses a `& .MuiMenu-paper` selector, move those styles to the top level of the variant `style`.

### 8. Move popup props to MenuPopup

Move the props and slots of the menu surface from `Menu` to `MenuPopup`.
On `MenuPopup`, `ref`, `className`, `style`, `sx`, event handlers, and HTML attributes target the menu surface; see [Slots](/material-ui/react-menu2/#slots).

- `slots.paper` and `slotProps.paper` become `slots.root` and `slotProps.root`, or top-level `MenuPopup` props.
  `slotProps.paper.component` becomes `render` on `MenuPopup`.
  `elevation` stays, with the default 8.
- On `Menu`, `className`, `style`, `sx`, `slots.root`, and `slotProps.root` target the Modal root, `.MuiMenu-root`.
  Move these root styles to `slotProps.portal` and `slots.portal`, not to the same props on `MenuPopup`.
  For example, set the stacking level with `slotProps.portal.sx.zIndex`.
- The `list`, `transition`, and `backdrop` slots keep their names, and the `positioner` slot is new.
- `container` and `keepMounted` move to `MenuPopup`.
  For the `container` changes, see [Portal containers](#portal-containers).

:::warning
Move menu naming attributes, such as `aria-label` and `aria-labelledby`, from `slotProps.list` to `MenuPopup` or its `slotProps.root`.
The list is now presentational, so screen readers don't announce a name on it.
See [Accessibility](/material-ui/react-menu2/#accessibility).
:::

### 9. Check the removed props

Delete or replace each removed prop, as the tables show.
A row that says only "Delete it." has no replacement.
The initial focus props, such as `autoFocus`, have none because Menu v2 sets the [initial highlight](#the-initial-highlight) itself.

**Menu**

| Props to remove        | What to do instead                                                                                                                                                                                                                                                                                                           |
| :--------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `autoFocus`            | Delete it.                                                                                                                                                                                                                                                                                                                   |
| `disableAutoFocusItem` | Delete it.                                                                                                                                                                                                                                                                                                                   |
| `variant`              | Delete it. If you used `"selectedMenu"` to show the current value, use radio items. See [The selectedMenu variant is gone](#the-selectedmenu-variant-is-gone).                                                                                                                                                               |
| `disableAutoFocus`     | Delete it.                                                                                                                                                                                                                                                                                                                   |
| `disableEnforceFocus`  | Delete it.                                                                                                                                                                                                                                                                                                                   |
| `disableRestoreFocus`  | Use `finalFocus={false}` on `MenuPopup`, or a ref or a function for another target. To open a Dialog from an item, see [Open a dialog](/material-ui/react-menu2/#open-a-dialog).                                                                                                                                             |
| `disableScrollLock`    | Use `modal={false}` on `Menu`. It also keeps the rest of the document interactive. See [Backdrop](/material-ui/react-menu2/#backdrop).                                                                                                                                                                                       |
| `disablePortal`        | Delete it. Menu v2 always renders in a portal, so the popup renders only on the client. Use `container` on `MenuPopup` to choose the portal target; see [Portal containers](#portal-containers). In a Dialog, also set `positionMethod="fixed"`; see [Menu inside a dialog](/material-ui/react-menu2/#menu-inside-a-dialog). |
| `hideBackdrop`         | Delete it. The Menu backdrop is invisible, so this prop only stopped outside clicks from closing the menu. To keep that behavior, see [Keep the menu open](/material-ui/react-menu2/#keep-the-menu-open).                                                                                                                    |
| `action`               | Delete it. The position updates automatically. See [Update the positioning props](#4-update-the-positioning-props).                                                                                                                                                                                                          |
| `PopoverClasses`       | Delete it. Menu v2 doesn't use `Popover`.                                                                                                                                                                                                                                                                                    |

**MenuList**

| Props to remove          | What to do instead                                                                         |
| :----------------------- | :----------------------------------------------------------------------------------------- |
| `autoFocus`              | Delete it.                                                                                 |
| `autoFocusItem`          | Delete it.                                                                                 |
| `dense`                  | Delete it. Menu v2 has no dense mode.                                                      |
| `variant`                | Delete it. See [The selectedMenu variant is gone](#the-selectedmenu-variant-is-gone).      |
| `disabledItemsFocusable` | Delete it. Disabled items are always focusable. See [Behavior changes](#behavior-changes). |

**MenuItem**

| Props to remove         | What to do instead                                                                                                                                                                                                                                                                                                                                                                                       |
| :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `autoFocus`             | Delete it.                                                                                                                                                                                                                                                                                                                                                                                               |
| `dense`                 | Delete it. Menu v2 has no dense mode.                                                                                                                                                                                                                                                                                                                                                                    |
| `selected`              | For one current value, use `MenuRadioItem` in a `MenuRadioGroup`. It has the `menuitemradio` role and `aria-checked`, and it adds a leading indicator column. Add `closeOnClick` to close the menu on selection. For independent toggles, use `MenuCheckboxItem`. In theme `variants`, match `checked` under `MuiMenu2CheckboxItem` or `MuiMenu2RadioItem`. See [Update the items](#6-update-the-items). |
| `focusVisibleClassName` | Use `.Mui-focusVisible` for the keyboard focus indicator. To style the highlighted item for both keyboard and pointer navigation, see [Shared theme styles](/material-ui/react-menu2/#shared-theme-styles).                                                                                                                                                                                              |
| `onFocusVisible`        | Delete it.                                                                                                                                                                                                                                                                                                                                                                                               |
| `action`                | Delete it. Menu v2 items have no `action` methods, such as `focusVisible()`.                                                                                                                                                                                                                                                                                                                             |

## Behavior changes

These changes are intentional and mostly bring the menu in line with the [WAI-ARIA menu pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/).

- **Opened with a pointer:** Menu highlights the selected item, or the first item.
  Menu v2 highlights nothing; see [The initial highlight](#the-initial-highlight).
- **Opened with a keyboard:** Menu highlights an item.
  Menu v2 highlights the first enabled item, or the last enabled item with ArrowUp; see [Accessibility](/material-ui/react-menu2/#accessibility).
- **Pointer after keyboard:** Menu keeps focus on the item that the keyboard reached.
  Menu v2 moves focus and the highlight to the item under the pointer, so the focus style moves and Enter acts on that item.
  To keep the classic behavior, set `highlightItemOnHover={false}` on `Menu` and on each `MenuSubmenu`, or in `MuiMenu2.defaultProps` and `MuiMenu2Submenu.defaultProps`.
- **Disabled items:** Menu skips them with the keyboard by default.
  Menu v2 keeps them focusable, and screen readers announce them as disabled; see [Accessibility](/material-ui/react-menu2/#accessibility).
- **Sibling content:** Menu hides it from screen readers with `aria-hidden`.
  Menu v2 keeps it in the accessibility tree.
- **Backdrop:** Menu renders an invisible backdrop that blocks outside clicks.
  Menu v2 renders the `backdrop` slot only when you set it, and a modal menu blocks outside clicks with an internal layer; see [Backdrop](/material-ui/react-menu2/#backdrop).
- **Scroll lock:** Menu locks the scroll of its `container`, the document body by default.
  A modal Menu v2 always locks the document body, so a scrollable `container` can scroll under the open menu; see [Backdrop](/material-ui/react-menu2/#backdrop).
- **Tab while open:** Menu closes, and focus returns to the trigger.
  With `MenuTrigger`, Menu v2 closes, and focus moves to the next element; see [Accessibility](/material-ui/react-menu2/#accessibility).
- **Focus guards:** While a menu or submenu is open, Base UI renders hidden elements next to its trigger.
  CSS sibling selectors near the trigger can match them; see [Trigger](/material-ui/react-menu2/#trigger).
- **Height:** Menu limits its height to the viewport height minus 96px.
  Menu v2 also limits it to the space at the anchor; see [Max height menu](/material-ui/react-menu2/#max-height-menu).
- **Long labels:** Menu keeps each label on one line.
  A label that doesn't fit can overlap a shortcut, and the menu clips any part past its edge.
  Menu v2 wraps the label, so the item gets taller.

Escape still closes the menu, and the default placement is still below the trigger, aligned to the start.

### Portal containers

`container` on `MenuPopup` accepts an element or a ref, but not a function.
Replace `container={() => element}` with `container={element}`.

The `container` defaults in `MuiModal` and `MuiPopover` don't apply to Menu v2.
Set `MuiMenu2Popup.defaultProps.container` instead, for example in a [shadow DOM](/material-ui/customization/shadow-dom/) app.

Unlike Menu, whose Modal root uses `position: fixed`, Menu v2 can clip when the `container` is inside an element that clips its overflow, such as the Dialog paper.
In a kept-mounted Dialog, a menu with `keepMounted` and the default portal container can also stay hidden from assistive technology.
See [Menu inside a dialog](/material-ui/react-menu2/#menu-inside-a-dialog) for both cases.

### The initial highlight

When users open a menu with a pointer, Menu v2 highlights nothing, so Enter can't activate an item that they didn't choose.
Native desktop menus behave this way.

This is a deliberate deviation from the ARIA Authoring Practices Guide (APG), which says that focus moves to an item when the menu opens, with no exception for pointer opens.
There's no prop to restore the classic behavior.
See the [Base UI discussion on initial focus](https://github.com/mui/base-ui/issues/2143) for the reasoning.

### The selectedMenu variant is gone

`variant="selectedMenu"` selected which item took focus when the menu opened.
`variant="menu"` focused the first item and, after a pointer open, hid its focus ring when another item had `selected`.
The new foundation can't express either behavior.

Radio items are the closest replacement, because they show the current value.
They don't control the initial highlight: Enter, Space, and ArrowDown highlight the first enabled item, even if another item is checked.
