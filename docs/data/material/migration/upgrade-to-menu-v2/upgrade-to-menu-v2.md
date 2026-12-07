# Upgrade to Menu v2

<p class="description">Move a menu from the Menu component to Menu v2: what to change, what behaves differently, and why.</p>

## Menu v2 status

Starting from v9.7, Material UI includes Menu v2 as an unstable component.
Import it from the `Unstable_Menu2` subpaths.
Its API can change in a minor release.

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
   The submenu backdrop covers its parent, so clicking the parent closes the child.
2. **`aria-hidden`.** `ModalManager` applies it to everything except the topmost modal, so an open submenu hides its parent from screen readers.
3. **Keys.** ArrowRight and ArrowLeft do nothing in a vertical list, and there's no hook to open a submenu.
4. **Focus.** Each modal has its own focus trap, and the traps don't coordinate when a submenu closes.
5. **Collision.** `Popover` doesn't flip, so a submenu near the edge of the screen is clipped.
6. **State.** Each `MenuList` keeps its own keyboard state, and nested lists share none of it.

Fixing this in place means rewriting `Menu`, `MenuList`, `MenuItem`, `Popover`, `Modal`, `ModalManager`, and `FocusTrap`.
It also means replacing two models that `Dialog` and every `Popover` depend on: backdrop dismissal and per-modal focus traps.
Three attempts along those lines were abandoned ([#14700](https://github.com/mui/material-ui/pull/14700), [#20591](https://github.com/mui/material-ui/pull/20591), [#37570](https://github.com/mui/material-ui/pull/37570)).

Menu v2 uses [Base UI](https://base-ui.com/react/components/menu) for this behavior.
It is included in `@mui/material`; no separate installation or import is needed.
Apps that don't import Menu v2 don't bundle Base UI.

## How to upgrade

:::warning
Menu v2 uses a different API approach: build each menu only from Menu v2 parts.
Do not put classic Menu and List components, such as `@mui/material/MenuItem`, `MenuList`, `Divider`, and `ListSubheader`, inside a Menu v2 menu:

- A classic `MenuItem` inside `MenuPopup` throws an error, also when you pass it to `render`.
- Menu v2 does not register other interactive components, such as `ListItemButton`, as items.
  Arrow keys and typeahead skip them, and a click on them does not close the menu.
- `Divider` and `ListSubheader` do not get the menu spacing or the group label relationship.

To use another component, such as a router link, pass it to the `render` prop of a part.
Menu v2 items also throw an error inside the classic `Menu`.
:::

### Static menu lists

For always-visible lists, such as [Menu List composition](/material-ui/react-menu/#composition-with-menu-list), keep `@mui/material/MenuList` and `@mui/material/MenuItem`.
Menu v2 has no standalone list component.

To change a static list into a popup, put `MenuTrigger` and `MenuPopup` inside `Menu`.
`MenuPopup` replaces the `Paper` and `MenuList` wrapper.
Then migrate the items as described in [Update the items](#6-update-the-items).
Omitting `MenuTrigger` does not make Menu v2 a static list; `MenuPopup` still renders a positioned popup in a portal.

### Context menus

Menu v2 doesn't support context menus; keep using the [classic Menu demo](/material-ui/react-menu/#context-menu).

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
The examples omit `2` from local names, but not from import paths.
In the Menu v2 code, `MenuItem` is `Unstable_Menu2Item`, not `@mui/material/MenuItem`.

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

Selecting a `MenuItem` closes the menu by default, so its `onClick={handleClose}` is no longer necessary.
Set `closeOnClick={false}` on a `MenuItem` to prevent that item press from closing the menu.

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

- Forward props and ref from a wrapper component to the element it renders, the same as with `Tooltip`.
  Otherwise, the menu doesn't open.
- Set `nativeButton={false}` on `MenuTrigger` when the element doesn't render a native `<button>`.
- Use `MenuSubmenuTrigger` to open a submenu, not a button.
  See [Submenu](/material-ui/react-menu2/#submenu).

To control the open state, keep `MenuTrigger` and pass `open` and `onOpenChange` to `Menu`.
See [Controlled menu](/material-ui/react-menu2/#controlled-menu).
To keep the `anchorEl` pattern, omit `MenuTrigger` and pass `anchor` to `MenuPopup`.
See [Without a trigger](/material-ui/react-menu2/#without-a-trigger).

### 3. Update the open and close props

`onOpenChange` replaces `onClose`, and `open` becomes optional:

```diff
-<Menu open={open} onClose={handleClose}>
+<Menu open={open} onOpenChange={handleOpenChange}>
```

- Use `defaultOpen` for an uncontrolled menu.
- `onClose(event, reason)` becomes `onOpenChange(open, eventDetails)`.
  It fires for opening and closing.
  Call `eventDetails.cancel()` to prevent the change.

Update any checks of the close reason:

| Menu `onClose` reason                                  | Menu v2 `eventDetails.reason` |
| :----------------------------------------------------- | :---------------------------- |
| `escapeKeyDown`                                        | `escape-key`                  |
| `backdropClick`                                        | `outside-press`               |
| `tabKeyDown`                                           | `focus-out`                   |
| No reason; an item's `onClick` handler closed the menu | `item-press`                  |

The `trigger-press` reason reports an open, and on a menu with `modal={false}` also a close.
On a modal menu, the internal click layer covers the trigger.
A second trigger click then closes the menu with `outside-press`, like the `backdropClick` reason of Menu.
Check the `open` argument and both reasons before you run close-only logic:

```js
function handleOpenChange(open, eventDetails) {
  const { reason } = eventDetails;
  if (!open && (reason === 'trigger-press' || reason === 'outside-press')) {
    saveDraft();
  }
}
```

Tab, Shift+Tab, and other focus changes can report `focus-out`.
For Tab, `eventDetails.event` is a native `FocusEvent`; for Shift+Tab, it is a native `KeyboardEvent`.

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

`MenuPopup` uses the `MenuTrigger` element as its anchor.
Pass `anchor` to position the menu against another element, or when you omit `MenuTrigger`.

- `anchorEl` becomes `anchor`.
  It also accepts refs and virtual elements.
- `anchorOrigin` and `transformOrigin` become `side`, `align`, `sideOffset`, and `alignOffset`.
  The defaults are `side="bottom"` and `align="start"`.
- `anchorReference="anchorPosition"` with `anchorPosition` becomes `anchor={virtualElement}`.
  Give the virtual element the position that you want.
  For context menus, see [Context menus](#context-menus).
- `anchorReference="none"` has no direct equivalent.
  Omitting `anchor` uses the trigger.
  Pass a virtual `anchor` at the position that you want.
- `marginThreshold` (default 16) becomes `collisionPadding` on `MenuPopup` (default 5).
- `action.updatePosition()` is removed, because the position updates automatically.
  Use `disableAnchorTracking` to stop tracking layout shifts.
  `actionsRef` provides `close()` and `unmount()`.
- `PopoverClasses` is removed, because Menu v2 doesn't use `Popover`.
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

Use the logical `inline-start` and `inline-end` sides to get the correct direction in right-to-left text.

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
Collision handling can still move the popup near viewport edges.

### 5. Check the transition

Move the transition props to `MenuPopup`.
They keep their names and defaults, except the `onEntered` and `onExited` callbacks:

- `slotProps.transition.onEntered` and `onExited` become `onOpenChangeComplete(open)` on `Menu`.
  It fires after the animation, with `true` after the menu opens and `false` after it closes.
- `slotProps.transition` no longer sets `in`, `appear`, `mountOnEnter`, `unmountOnExit`, or the unmount.
  Base UI controls them.

`slots.transition` still defaults to `Grow`, and `transitionDuration` still defaults to `'auto'`, so the duration depends on the menu height.
Set `slots.transition` to `null` to animate with CSS.
The menu surface then has the `data-starting-style` and `data-ending-style` attributes.
See [Transitions](/material-ui/react-menu2/#transitions).

### 6. Update the items

Replace each classic component in the menu with a Menu v2 part or prop.
Separators, groups, links, and checked items become dedicated parts:

- `<Divider />` between items becomes `MenuSeparator`, which controls its own margins.
  Items do not add margins to a plain `Divider`.
- `ListSubheader` becomes `MenuGroup` with `MenuGroupLabel`, which adds the correct ARIA relationship.
- Items with `href`, `LinkComponent`, or `component="a"` become `MenuLinkItem`, which renders a real `<a role="menuitem">`.
  For a router link, use `render={<RouterLink to="/profile" />}` and forward props, ref, and children to an anchor.
- Items with `role="menuitemcheckbox"` become `MenuCheckboxItem`.
  Its `checked` or `defaultChecked` prop replaces `selected`, and it reports the new state through `onCheckedChange(checked, eventDetails)`.
- Items with `role="menuitemradio"` become `MenuRadioItem` inside a `MenuRadioGroup`.
  Give each item a `value`, and set the current value with `value` or `defaultValue` on the group.
  The group reports the new value through `onValueChange(value, eventDetails)`.

In both callbacks, `eventDetails.event` is a native event, not a React synthetic event.
Its target can be a descendant of the item.

`MenuCheckboxItem`, `MenuRadioItem`, and `MenuLinkItem` keep the menu open by default.
Set `closeOnClick` on these items to close the menu after selection.

All item parts, groups, labels, separators, and popups use optional `render` instead of `component`.
Put custom component props on the supplied element:

```diff
-<MenuItem component="li">File</MenuItem>
+<MenuItem render={<li />}>File</MenuItem>
```

These parts share three customization options:

- `render` changes the element or composes another component while keeping Material styles, theme overrides, and item ripple.
- `slotProps.root` supplies root attributes, a ref, and `sx`.
  Its callback receives the props and the live state; on popups, it receives only the props. The render function receives the Base UI state, as in Base UI.
- `slots.root` replaces the styled root and takes precedence over `render`.
  Utility classes and Base UI props remain, but Material styles, theme overrides, ripple, and `sx` processing are not added automatically.

Forward props, ref, and children to preserve behavior, label associations, and any indicators or ripple.
Root attributes can also go on the component or its render element.
See [Item customization](/material-ui/react-menu2/#item) and [Group customization](/material-ui/react-menu2/#groups).

Checkbox and radio items keep their `indicator` slot, `icon`, and `checkedIcon` props.
`MenuSubmenuTrigger` keeps its `indicator` slot and accepts `slots={{ indicator: null }}` to omit it.

Set label and separator visual props on the corresponding component, and use `sx` for other styles:

- `MenuGroupLabel` accepts `color`, `disableGutters`, and `inset`.
  Default labels are non-sticky; there is no `disableSticky` prop.
- `MenuSeparator` accepts Divider visual props, such as `variant="inset"`.

These visual props apply only to the default root, including with `render`.
Provide appearance in a replacement `slots.root` component.
The separator `orientation` still controls semantics with either root.
See [Label and separator customization](/material-ui/react-menu2/#labels-and-separators).

These item props work as before:

- `disableGutters` and `divider` are unchanged.
- `disabled` is unchanged on supported item parts, but disabled items now stay focusable.
  See [Behavior changes](#behavior-changes).
  `MenuLinkItem` does not support this prop.
- `disableRipple` still controls ripple on the default `ButtonBase` root.

These `MenuList` props move or change:

- `MenuList.disableListWrap` becomes `loopFocus` on `Menu` (default `true`), with the value inverted.
- To replace `MenuList.disablePadding`, set `sx={{ '--Menu2-listPadding': '0px' }}` on `MenuPopup`.
  The `list` slot is a plain `div`, so it has no `disablePadding` prop.
- `slotProps.list.component` becomes `slotProps.list.render`, for example `render: <section />`.
- Naming attributes on `slotProps.list` move to `MenuPopup`.
  See [Move popup props to MenuPopup](#8-move-popup-props-to-menupopup).

Removed item and `MenuList` props, such as `selected`, are listed in [Check the removed props](#9-check-the-removed-props).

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
Do not keep `ListItemIcon` and `ListItemText` as item children.
They keep their List styles: `ListItemText` adds vertical margins, and `ListItemText inset` adds a 56px left padding.

For a radio item with an existing icon, pass it to `icon` instead of `startAdornment` to keep a single leading column.
Use a distinct `checkedIcon` so the current choice is visible without relying on color:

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
Keep the `MuiMenu` and `MuiMenuItem` keys while the app uses `Select`, `TablePagination`, or a classic `Menu`.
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

The CSS classes use the same component names as the theme keys:

| Menu class       | Menu v2 class           | Submenu class                  |
| :--------------- | :---------------------- | :----------------------------- |
| `.MuiMenu-root`  | `.MuiMenu2Popup-portal` | `.MuiMenu2SubmenuPopup-portal` |
| `.MuiMenu-paper` | `.MuiMenu2Popup-root`   | `.MuiMenu2SubmenuPopup-root`   |
| `.MuiMenu-list`  | `.MuiMenu2Popup-list`   | `.MuiMenu2SubmenuPopup-list`   |

For example, use `& .MuiMenu2Popup-list` for Menu v2 where you use `& .MuiMenu-list` for the classic Menu.
The `menu2PopupClasses` and `menu2SubmenuPopupClasses` exports provide these class names from `@mui/material/Unstable_Menu2Popup` and `@mui/material/Unstable_Menu2SubmenuPopup`.

The Menu v2 list is a plain `div`, so `MuiList` theme styles and default props do not apply to it.
To keep these styles on the menu list, copy them to `styleOverrides.list` on `MuiMenu2Popup`.
To replace a global `disablePadding` default, set `'--Menu2-listPadding': '0px'` on `MuiMenu2Popup.styleOverrides.root`.
In the same way, `MuiListItemIcon` theme styles and default props do not apply to the start adornments and the checkbox and radio indicators.
The `.MuiListItemIcon-root` selectors also do not match them, for example in item styles that you copy from `MuiMenuItem`.
Copy these styles to `styleOverrides.startAdornment` on `MuiMenu2Item`, and to `styleOverrides.indicator` on `MuiMenu2CheckboxItem` and `MuiMenu2RadioItem`.
`MuiListSubheader` theme styles and default props also do not apply to the group labels.
The `.MuiListSubheader-*` selectors do not match them; use `.MuiMenu2GroupLabel-root` instead.
Copy the theme styles to `styleOverrides.root` on `MuiMenu2GroupLabel`, and the `color`, `disableGutters`, and `inset` defaults to its `defaultProps`.
The group label has no state classes, so use `variants` with the matching props for state styles.
For example, use `props: { inset: true }` for the `inset` style key, `props: { disableGutters: false }` for `gutters`, and `props: { color: 'primary' }` for `colorPrimary`.

Menu v2 has separate theme keys for behavior and presentation:

- `MuiMenu2` and `MuiMenu2Submenu` support `defaultProps` only.
  `Menu` and `MenuSubmenu` render no DOM element, so they have no ref, `sx`, or slots.
- `MuiMenu2Popup` and `MuiMenu2SubmenuPopup` style the popups.
  `MuiMenu2Popup` styles also apply to the matching submenu popup slots.
- Each item part has its own key, such as `MuiMenu2Item`.
  `MuiMenu2Item` styles apply to the default styled item roots.
- `MuiMenu2Trigger` supports `defaultProps` only, such as `openOnHover`.
  The trigger element keeps its own styles.
  Theme its component, or style the `.MuiMenu2Trigger-root` class.

Component-specific styles apply after shared styles, including theme variants.
For example, `MuiMenu2CheckboxItem` overrides apply after `MuiMenu2Item` overrides.
`defaultProps` are not shared.
Utility classes remain specific to each part.

Copy item `variants` from `MuiMenuItem` to `MuiMenu2Item` with the `styleOverrides`.
Variants that match `selected` no longer apply, because Menu v2 items don't have that prop.
Match on `checked` under `MuiMenu2CheckboxItem` or `MuiMenu2RadioItem` instead.

`MuiMenu2Popup` variants style only the menu surface, which is the `root` slot.
They don't style the portal that replaces `.MuiMenu-root`.
If a `MuiMenu` variant uses a `& .MuiMenu-paper` selector, move those styles to the top level of the variant `style`.

### 8. Move popup props to MenuPopup

Props that styled or named the menu surface now go on `MenuPopup`.
Each prop targets one element:

- `ref`, `className`, `style`, `sx`, event handlers, and HTML attributes target the menu surface, which is the `root` slot.
  `elevation` sets its Paper elevation, with the default 8.
  `PaperProps.component` becomes `render` on `MenuPopup`.
- `side`, `align`, and `slotProps.positioner` target the positioned element.
- `slotProps.portal` sets the stacking level for the menu and its modal interaction layer.
- `slots` and `slotProps` also customize the `list`, `backdrop`, and `transition` slots.
  There's no `trigger` slot: put trigger props on `MenuTrigger`.

:::warning
Move menu naming attributes, such as `aria-label` and `aria-labelledby`, from `slotProps.list` to `MenuPopup` or its `slotProps.root`.
The list is now presentational, so a name on it is not announced.
:::

### 9. Check the removed props

Delete or replace each removed prop as shown in the tables.
A row that says only "Delete it." has no replacement.
The initial focus props, such as `autoFocus`, have none because Menu v2 sets the [initial highlight](#the-initial-highlight) itself.

**Menu**

| Props to remove        | What to do instead                                                                                                                                                                                        |
| :--------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `autoFocus`            | Delete it.                                                                                                                                                                                                |
| `disableAutoFocusItem` | Delete it.                                                                                                                                                                                                |
| `variant`              | Delete it. If you used `"selectedMenu"` to show the current value, use radio items. See [The selectedMenu variant is gone](#the-selectedmenu-variant-is-gone).                                            |
| `disableAutoFocus`     | Delete it.                                                                                                                                                                                                |
| `disableEnforceFocus`  | Delete it.                                                                                                                                                                                                |
| `disableRestoreFocus`  | Use `finalFocus={false}` on `MenuPopup`.                                                                                                                                                                  |
| `disableScrollLock`    | Use `modal={false}` on `Menu`. It also keeps the rest of the document interactive.                                                                                                                        |
| `disablePortal`        | Delete it. Menu v2 always renders in a portal. Use `container` on `MenuPopup` to choose the portal target. In a Dialog, also set `positionMethod="fixed"`. See [Portal containers](#portal-containers).   |
| `hideBackdrop`         | Delete it. The Menu backdrop is invisible, so this prop only stopped outside clicks from closing the menu. To keep that behavior, see [Keep the menu open](/material-ui/react-menu2/#keep-the-menu-open). |
| `action`               | Delete it. The position updates automatically. See [Update the positioning props](#4-update-the-positioning-props).                                                                                       |
| `PopoverClasses`       | Delete it. Menu v2 doesn't use `Popover`.                                                                                                                                                                 |

**MenuList**

| Props to remove          | What to do instead                                                                         |
| :----------------------- | :----------------------------------------------------------------------------------------- |
| `autoFocus`              | Delete it.                                                                                 |
| `autoFocusItem`          | Delete it.                                                                                 |
| `dense`                  | Delete it. Menu v2 has no dense mode.                                                      |
| `variant`                | Delete it. See [The selectedMenu variant is gone](#the-selectedmenu-variant-is-gone).      |
| `disabledItemsFocusable` | Delete it. Disabled items are always focusable. See [Behavior changes](#behavior-changes). |

**MenuItem**

| Props to remove         | What to do instead                                                                                                                                                                                                                                                                                                                                                                             |
| :---------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `autoFocus`             | Delete it.                                                                                                                                                                                                                                                                                                                                                                                     |
| `dense`                 | Delete it. Menu v2 has no dense mode.                                                                                                                                                                                                                                                                                                                                                          |
| `selected`              | For one current value, use `MenuRadioItem` inside a `MenuRadioGroup`. The default role changes from `menuitem` to `menuitemradio`, so screen readers announce the checked state (`aria-checked`). Radio items add a leading indicator column. Add `closeOnClick` to close the menu on selection. For independent toggles, use `MenuCheckboxItem`. See [Update the items](#6-update-the-items). |
| `focusVisibleClassName` | Use `.Mui-focusVisible` for the keyboard focus indicator. To style the highlighted item for both keyboard and pointer navigation, see [Shared theme styles](/material-ui/react-menu2/#shared-theme-styles).                                                                                                                                                                                    |
| `onFocusVisible`        | Delete it.                                                                                                                                                                                                                                                                                                                                                                                     |
| `action`                | Delete it. Menu v2 items have no `action` methods, such as `focusVisible()`.                                                                                                                                                                                                                                                                                                                   |

## Behavior changes

These changes are intentional and mostly bring the menu in line with the [WAI-ARIA menu pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/).

- **Opened with a pointer:** Menu highlights the selected item, or the first item.
  Menu v2 highlights nothing.
  See [The initial highlight](#the-initial-highlight).
- **Opened with a keyboard:** Menu highlights an item.
  Menu v2 highlights the first enabled item, and ArrowUp highlights the last enabled item.
- **Disabled items:** Menu skips them with the keyboard by default.
  Menu v2 keeps them focusable with arrow keys and announces them as disabled, but they cannot be activated.
- **Sibling content:** Menu hides it from screen readers with `aria-hidden`.
  Menu v2 keeps it in the accessibility tree.
- **Backdrop:** Menu renders one by default.
  Menu v2 renders a visual backdrop only when you configure it.
  A modal menu blocks outside clicks with an internal layer.
  See [Backdrop](#backdrop).
- **Tab while open:** Menu closes, and focus returns to the trigger.
  With `MenuTrigger`, Tab closes Menu v2 and moves focus to the next element. Shift+Tab closes it and returns focus to the trigger.
  [Without a trigger](/material-ui/react-menu2/#without-a-trigger), Tab can move focus out of the menu without closing it.
- **Submenus:** Menu doesn't support them.
  Menu v2 opens them on mouse hover after 100 ms, touch tap, or keyboard activation.

Escape still closes the menu, and the default placement is still below the trigger, aligned to the start.

A mouse click on a submenu trigger does not bypass the hover delay.
Set `openOnHover={false}` on `MenuSubmenuTrigger` to disable hover opening and open with a mouse click instead.
Touch taps and keyboard activation remain available.
See [Submenu](/material-ui/react-menu2/#submenu).

### Backdrop

A modal menu renders a transparent internal layer that blocks outside clicks.
It is absent when the menu opens on hover or has `modal={false}`.
The `backdrop` slot on `MenuPopup` is a visual layer only, and it lets clicks through.
Set `slots.backdrop` or `slotProps.backdrop` to render it, for example to dim the page.
`slots={{ backdrop: null }}` removes only the visual layer.
To let outside clicks reach the page, set `modal={false}`.

### Scroll locking

`modal` defaults to `true`, which locks page scrolling, also for touch input.
Menus opened by hover are non-modal.

### Retained menus in dialogs

A `MenuPopup` with `keepMounted` inside a kept-mounted Material UI Dialog can remain under `aria-hidden="true"` with the default portal container.
The visible menu can then be hidden from assistive technology.

:::warning
Leave `keepMounted` disabled on `MenuPopup` inside a kept-mounted Dialog.
:::

To keep `keepMounted`, pass a `container` inside the Dialog.
Then set `positionMethod="fixed"` on `MenuPopup` and on each `MenuSubmenuPopup`.
See [Portal containers](#portal-containers).

### Portal containers

`container` on `MenuPopup` accepts an element or a ref, but not a function.
Replace `container={() => element}` with `container={element}`.

With `defaultOpen` or `keepMounted`, `MenuPopup` can read a `container` ref before its element is attached.
The menu then renders in `document.body` instead of the container.
Keep the container element in state with a callback ref, and pass that element to `container`.
While the value is `null`, the portal waits.

```jsx
const [container, setContainer] = React.useState(null);

<div ref={setContainer}>
  <Menu defaultOpen>
    <MenuTrigger render={<Button>Options</Button>} />
    <MenuPopup container={container}>
      <MenuItem>Profile</MenuItem>
    </MenuPopup>
  </Menu>
</div>;
```

A `container` inside a positioned element that clips its overflow, such as the Dialog paper, also clips the menu.
The menu then shrinks to the space that is left in that element.
Submenus render in the same container, so they clip too.
Set `positionMethod="fixed"` on `MenuPopup` and on each `MenuSubmenuPopup` to let the menus extend past that element:

```jsx
<MenuPopup container={container} positionMethod="fixed">
  <MenuItem>Profile</MenuItem>
  <MenuSubmenu>
    <MenuSubmenuTrigger>More</MenuSubmenuTrigger>
    <MenuSubmenuPopup positionMethod="fixed">
      <MenuItem>Settings</MenuItem>
    </MenuSubmenuPopup>
  </MenuSubmenu>
</MenuPopup>
```

### The initial highlight

When users open a menu with a pointer, Menu v2 highlights nothing, so pressing Enter can't activate an item they didn't choose.
Native desktop menus behave this way.

This is a deliberate deviation from the ARIA Authoring Practices Guide (APG), which says that focus moves to an item when the menu opens, with no exception for pointer opens.
There's no prop to restore the classic behavior.
See the [Base UI discussion on initial focus](https://github.com/mui/base-ui/issues/2143) for the reasoning.

### The selectedMenu variant is gone

`variant="selectedMenu"` selected which item took focus when the menu opened.
`variant="menu"` focused the first item and, after a pointer open, hid its focus ring when another item was selected.
The new foundation can't express either behavior.

Radio items are the closest replacement, because they show the current value.
They don't control the initial highlight: Enter, Space, and ArrowDown highlight the first enabled item, even if another item is checked.

### Styling around triggers

While a menu or submenu is open, Base UI renders hidden `span` elements next to its trigger to manage tab order and accessibility.
The focus guards among them have a `data-base-ui-focus-guard` attribute.

:::warning
Sibling selectors in CSS (`+`, `~`, `:last-child`) near a trigger can match these hidden elements.
Style each part directly instead.
:::

### Menu height

Menu v2 keeps the classic height limit of the viewport minus 96px and also limits its height to the space available at the anchor.
