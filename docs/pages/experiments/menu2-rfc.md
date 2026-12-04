---
title: 'RFC draft: Menu successor with submenu support'
description: A proposal for a Base UI-backed Menu successor, with submenu support and Material UI customization.
---

# RFC draft: Menu successor with submenu support

<p class="description">This is a draft for maintainer review, not an approved release plan. Please add review comments on this file.</p>

Suggested issue title: `[RFC] Menu: Base UI-based successor with submenu support`

The sections match `.github/ISSUE_TEMPLATE/3.rfc.yml`. Companion experiments: [playground](/experiments/menu2-playground/), [recipes](/experiments/menu2-recipes/).

## What's the problem?

Material UI's `Menu` does not support submenus. [#11723](https://github.com/mui/material-ui/issues/11723) tracks the request since 2018. The v0.x component had nested menus, but the v1 rewrite removed them.

The [Menubar docs](https://mui.com/material-ui/react-menubar/) show how to compose Base UI submenus. Users have asked for a packaged component instead ([#48336](https://github.com/mui/material-ui/issues/48336)). Copied examples and community packages do not provide a submenu API that Material UI maintains and tests.

We propose a Base UI-backed successor with Material visuals and full theme support. The current `Menu` stays stable. This integration also tests rules for future Material UI components built on Base UI; it does not commit every component to the same API shape.

## What are the requirements?

1. **Correct behavior at any nesting depth:** trigger semantics, RTL-aware arrow keys, Escape that closes one level, focus return to the parent item, and typeahead at each level.
2. **Pointer support:** hover-open delays and safe diagonal travel from a trigger to its submenu.
3. **Positioning:** flip at boundaries, track the anchor, and limit the popup to the available space.
4. **Material presentation and customization:** shared styles, `sx`, utility classes, root composition, slots, and theme `defaultProps`/`styleOverrides`/`variants`.
5. **Low cost for existing users:** preserve the classic API and behavior. Keep Base UI out of bundles that do not use the successor. Measure the classic subpath and barrel import costs separately.
6. **Familiar API where possible:** document changed behavior and features with no direct replacement.
7. **Related menu features:** checkbox and radio items, labeled groups, and hover-open. A dedicated context menu follows separately.
8. **Maintained behavior:** reuse Base UI's focus, dismissal, and positioning logic.
9. **Normal Material UI integration:** standard imports, tooling, theming, and tests. Users must not need a separate Base UI installation.

## What are our options?

### Option A: Add submenus to the existing Menu

Earlier attempts show the integration risks:

| Attempt                                                 | Approach                       | Main concern                                                           |
| :------------------------------------------------------ | :----------------------------- | :--------------------------------------------------------------------- |
| [#14700](https://github.com/mui/material-ui/pull/14700) | Nested Menu components         | Required changes to the menu implementation and API.                   |
| [#20591](https://github.com/mui/material-ui/pull/20591) | A `subMenu` prop on `MenuItem` | Bundle cost, hover intent, positioning, and regression risk.           |
| [#37570](https://github.com/mui/material-ui/pull/37570) | A docs demo                    | Accessibility review found problems with Escape and submenu semantics. |

The current stack is `Menu → Popover → Modal`. Nested instances have separate backdrops and focus traps. `ModalManager` hides content outside the top modal, including the parent menu. `MenuList` has no shared submenu navigation state, and `Popover` does not flip to the other side of an anchor.

Supporting submenus would require changes across that stack or a separate behavior path within the existing API. Base UI already supplies the coordinated menu tree. We reject this option because it adds risk to existing consumers and duplicates that work.

### Option B: Leave it as copy-paste docs code

Useful as an example, but not the end state. Users still own the integration, updates, tests, and theme contract.

### Option C: Wait for the next major

This delays the feature and API feedback. An unstable successor lets us test the proposal without replacing the current `Menu`.

### Option D: A successor built on Base UI, shipped as public unstable (proposed)

[Base UI Menu](https://base-ui.com/react/components/menu) supplies submenu navigation, hover intent, focus return, typeahead, and collision handling. Material UI supplies presentation, customization, and the public API.

This reduces new behavior code, but does not remove integration work. We must test the composed result and document the differences below.

## Proposed solution

Build on the [proof of concept](https://github.com/mui/material-ui/pull/48663) and [companion experiment](https://github.com/mui/material-ui/pull/48823).

The team chose [explicit root, trigger, and popup components](#api-shape-explicit-root-trigger-and-popup) to separate behavior from the rendered surfaces.
Detached triggers are outside the initial release.

### Positioning (decided)

Ship under `Unstable_` while the API settles, with one component per subpath:

```jsx
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2Trigger from '@mui/material/Unstable_Menu2Trigger';
import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import Menu2Item from '@mui/material/Unstable_Menu2Item';
```

The classic `Menu` keeps its API. Menu2 reuses no code from the classic `Menu`, `MenuList`, or `MenuItem`. Menu2 popups and indicators share styled bases. The Menu2 surface and item theme styles apply before the more specific component styles. Items set `defaultMuiPrevented`, which `useButtonBase` honors since [PR #49850](https://github.com/mui/material-ui/pull/49850), so Base UI can own Enter and Space activation without ButtonBase activating the item again.

### Rules for Base UI-backed components (Menu is the first)

- **Customization:** use `render` for the unstyled `Menu2Trigger`. On items, groups, labels, separators, and popups, `render` keeps Material styles; `slots.root` replaces the styled root. The other DOM slots follow the same rule with `slotProps.<slot>.render` and `slots.<slot>`. No part or slot takes `component`. The customization targets below define the forwarding contract.
- **Slot handling:** use `useSlot` for item, group, label, and separator roots and the popup list. At Base UI render boundaries, reuse `appendOwnerState`, `resolveComponentProps`, and Material UI's `mergeSlotProps`. Use Base UI's `mergeProps` for behavioral props and compose refs. Keep adapters local until another integration needs them. They filter Material props from host elements, combine state classes, infer native buttons, and prevent duplicate keyboard activation.
- **Style reuse:** do not reuse code from the classic `Menu`, `MenuList`, or `MenuItem`. Copy their styles where Menu2 needs them. General components, such as `Paper`, `Divider`, and `ButtonBase`, stay. Menu2 renders no List components. The popup list, the start adornments, the indicators, and the group labels are plain styled elements. The `MuiList`, `MuiListItemIcon`, and `MuiListSubheader` theme keys do not reach Menu2. New parts own their spacing; use `Menu2Separator` between items.
- **Composition:** build menus only from Menu2 parts. A classic `MenuItem` throws inside a Menu2 popup, and Base UI does not register other components as items. Compose other components through `render` on a part.
- **Presentation:** retain `disableGutters` and `divider`. Omit the visual-only `selected` prop; checkbox and radio items express checked state.
- **Density:** Menu2 has no dense mode. Items and popup lists do not take `dense`. `unstable_enhanceDensity` sizes the items, indicators, group labels, and inset separators on its scale, and keeps their text aligned.
- **Dependency:** make `@base-ui/react` a direct dependency of `@mui/material`. Review version updates rather than auto-merge them. Test the upstream states used by the integration, including checked indicators, starting and ending transitions, and resolved placement.
- **Theme state:** keep `Mui-*` classes and `ownerState` as the Material customization contract. Item render callbacks, slot callbacks, and theme variants receive the live highlighted state and, where applicable, the checked or open state. Exit-tint tracking stays internal. Popup slot callbacks receive resolved public props, not live uncontrolled open state. Internal animation and placement styles can use Base UI attributes.
- **API boundary:** explicitly pick the forwarded root, trigger, and positioner props. Review new upstream props and changes to exposed types; this is not complete type isolation. Keep Base UI's callback names and signatures: `onOpenChange(open, eventDetails)`, `onCheckedChange(checked, eventDetails)`, and `onValueChange(value, eventDetails)`.
- **Tooling and tests:** use API generation and `describeConformance` for rendered parts. Test behavior differences and the integration boundary as well as the individual parts. Root components have behavior tests; popup conformance tests target the menu surface.

### API shape: explicit root, trigger, and popup

`Menu2` and `Menu2Submenu` own behavior and render no element. Each contains an explicit trigger and popup. `Menu2Popup` and `Menu2SubmenuPopup` combine Portal, Positioner, Popup, Paper, Grow, and a list `div`. This exposes the composition boundary without requiring callers to assemble every internal layer. Items, links, checkbox items, radio groups and items, groups, labels, and separators remain separate. Checkbox and radio indicators are internal defaults, not separate public components.

```jsx
<Menu2>
  <Menu2Trigger render={<Button>Options</Button>} />
  <Menu2Popup elevation={4}>
    <Menu2Item onClick={handleCut}>Cut</Menu2Item>
    <Menu2Submenu>
      <Menu2SubmenuTrigger>Share</Menu2SubmenuTrigger>
      <Menu2SubmenuPopup>
        <Menu2Item>Email</Menu2Item>
        <Menu2Item>Copy link</Menu2Item>
      </Menu2SubmenuPopup>
    </Menu2Submenu>
  </Menu2Popup>
</Menu2>
```

The trigger components have different presentation contracts:

- `Menu2Trigger` requires `render` with an element or a function. Both must forward the supplied props and ref. Put `openOnHover`, `delay`, and `closeDelay` on `Menu2Trigger`; event handlers and trigger attributes can also go on the supplied element.
- `Menu2SubmenuTrigger` has a styled menu-item default and an optional `render` prop. Put `disabled`, `label`, and hover props on that trigger. `Menu2Submenu` has no `disabled` prop or trigger slot.
- `Menu2Item`, `Menu2CheckboxItem`, `Menu2RadioItem`, and `Menu2SubmenuTrigger` infer `nativeButton` from a host render element, such as `render={<button />}`. For a custom component or render function that returns a native button, set `nativeButton`. `Menu2Trigger` cannot infer it from a custom renderer; set its `nativeButton` prop when needed.

The explicit submenu trigger avoids registering one DOM node as both an item and a submenu trigger. It costs one public component and theme key, but gives the trigger one behavioral owner. An alternative would make a generic item switch its behavior according to context; this proposal keeps that distinction explicit.

For the classic controlled pattern, omit `Menu2Trigger`, set `open` on `Menu2`, and set `anchor` on `Menu2Popup`. The caller owns the external button's ARIA attributes and the accessible popup label. Set `finalFocus` on the popup to return focus to the opening element. See the [controlled-anchor example](/experiments/menu2-playground/#controlled-anchor).
`finalFocus` does not provide keyboard opening or initial item focus: with only an external button's `onClick`, Enter opens onto the menu container, and ArrowDown and ArrowUp do not open it.
`Menu2Trigger` handles these keys and focuses the first enabled item on Enter, Space, or ArrowDown, and the last on ArrowUp.

#### Customization targets

All item parts, groups, labels, separators, and popups share this contract, without a `component` prop:

- **`render`** accepts an element or a function with props and typed state. It changes the element or composes a component while keeping Material styles, theme overrides, `sx`, and item ripple. Forward props, ref, and children to preserve behavior, label associations, indicators, and ripple.
- **`slotProps.root`** supplies root attributes, a ref, and `sx`. Its callback receives the props and the live state; on popups, it receives only the props. `render` receives the Base UI state of the part, unchanged. Root attributes can also go on the component or render element; element-specific props and refs belong on that element.
- **`slots.root`** replaces the styled root and its render adapter, so it takes precedence over `render`. The replacement receives utility classes, Base UI behavior props and data attributes, and children, including indicators. It must forward props, ref, and children. Default Material styles, theme style overrides, ripple, and `sx` processing are not added automatically.

`Menu2Item`, groups, labels, and separators default to a `div`. Render functions receive these part-specific states:

- Items receive live state, including `highlighted`; checkbox and radio items also expose `checked`.
- Submenu triggers expose the logical `open` state, not the retained exit tint.
- Group and label state is empty. Radio group state contains only `disabled`, not the selected value.
- Separator state contains `orientation`.
- Popup state contains `open`, `side`, `align`, and `transitionStatus`. The popup `render` targets the menu surface.
- List state is empty, as in Base UI's `Menu.List`. Checkbox and radio indicators receive the Base UI indicator state. The submenu indicator receives the trigger state.
- Portal state is empty. Positioner state contains `open`, `side`, `align`, `anchorHidden`, `nested`, and `instant`. Backdrop state contains `open` and `transitionStatus`.

Indicators remain separate slots. On the portal, positioner, backdrop, list, and indicator slots, `slotProps.<slot>.render` changes the slot element and keeps its styles. A replacement slot takes precedence over `render`. The transition slot wraps the surface and renders no element, so it takes no `render`. Set `slots.indicator` to `null` on a submenu trigger to omit its arrow.

Labels use their own non-sticky styles, controlled by `color`, `disableGutters`, and `inset`; there is no `disableSticky` prop.
Separators use Divider styles and menu spacing, controlled by `absolute`, `flexItem`, `textAlign`, `variant`, and `orientation`.
Use top-level visual props and `sx` for appearance; `render` keeps these styles.
With `slots.root`, provide appearance in the replacement instead. The separator `orientation` still controls semantics.

`MuiMenu2` and `MuiMenu2Submenu` configure behavioral `defaultProps`. They have no DOM ref, `sx`, slots, style overrides, or theme variants. `MuiMenu2Trigger` also supports `defaultProps` only. The surface theme keys are `MuiMenu2Popup` and `MuiMenu2SubmenuPopup`, with their own exported class hooks.

Submenu popups inherit `MuiMenu2Popup` styles for their matching slots. Default styled item roots inherit `MuiMenu2Item` styles. Shared overrides and variants apply first, then the component-specific theme styles, with `sx` last. CSS specificity still applies. Callbacks receive the owner state of the rendered component: on items, the props and the live state; on popups, only the props. Utility classes remain component-specific, and `defaultProps` do not pass between theme keys.

For a shared highlight background, see [Shared theme styles](/material-ui/react-menu2/#shared-theme-styles). Items retain the `divider` and `gutters` override keys from the classic MenuItem. Items have no `dense` key. The utility classes stay available; the classic MenuItem theme API is unchanged.

The [documented state data attributes](/material-ui/react-menu2/#state-data-attributes) are also public styling hooks. Keep the Base UI names, including `data-popup-open` on triggers and `data-open` on popup surfaces. Undocumented attributes and internal `data-mui-*` markers are not part of this contract.

Checkbox and radio items own their `indicator` slot. Set `icon` and `checkedIcon` on an item or in its theme `defaultProps` to change the icon for each state, as on Checkbox and Radio. An item prop replaces only the matching theme value. `null` hides the icon for that state and keeps the indicator in place. Icons use `fontSize="small"` unless the icon element sets `fontSize`. Use `slots.indicator`, `slotProps.indicator`, and the item's `styleOverrides.indicator` to customize the container. The icon gets the `indicatorIcon` utility class and `classes.indicatorIcon`; style it with `styleOverrides.indicatorIcon`. If `slotProps.indicator.children` is not `null` or `undefined`, it replaces the icon. The defaults have no separate exports or theme keys.

| Target                        | Top-level props                                                                 | Slot         |
| :---------------------------- | :------------------------------------------------------------------------------ | :----------- |
| Shared stacking layer         | `container`, `keepMounted`                                                      | `portal`     |
| Positioned element            | Positioning props                                                               | `positioner` |
| Paper surface (`role="menu"`) | `ref`, `className`, `style`, `sx`, `elevation`, event handlers, HTML attributes | `root`       |
| Presentational list           | None                                                                            | `list`       |
| Animation                     | `transitionDuration`                                                            | `transition` |
| Root-menu visual backdrop     | None                                                                            | `backdrop`   |

These props and slots belong to the popup, not the behavioral root. The `portal` slot uses `theme.zIndex.modal` to keep the menu, its click blocker, and its backdrop above content such as Dialog. Both layers stay behind the menu. Submenus share the parent stacking context; change the root-menu portal to change the whole menu's stacking level.

Each slot ref targets its own element. Positioning props can go on the popup or `slotProps.positioner`; the positioned element carries placement attributes such as `data-side`. The positioner has no separate public component. With `keepMounted`, the default portal hides after the exit transition when its direct positioner becomes hidden. A replacement `slots.portal` must supply its own stacking and closed-state styles.

A `styled(Menu2Popup)` class attaches to the Paper surface. Root slot `sx` takes precedence over top-level `sx` for conflicting properties.

All popup HTML attributes reach the menu surface. Matching `slotProps.root` attributes take precedence. An explicit `aria-labelledby` takes precedence over `aria-label`; either replaces the inferred trigger name.

Popup event handlers observe navigation keys that Base UI stops before they reach the portal. Handlers in `slotProps.portal` observe only events that reach that element. Replacing a slot changes its rendered element, not the underlying Base UI provider.

#### Benchmark results

A browser benchmark compared the classic Menu and the successor. The Menu2 tests check the successor column. These results describe the tested desktop configuration, not every device or assistive technology.

| Dimension              | Classic `Menu`                      | Successor                                          |
| :--------------------- | :---------------------------------- | :------------------------------------------------- |
| Open from trigger      | Caller connects the button          | Supplied trigger supports click and keyboard       |
| Initial keyboard focus | Depends on caller's open handling   | First enabled item; last enabled item with ArrowUp |
| Initial pointer focus  | Selected item, or first item        | Popup; no highlighted item                         |
| Disabled items         | Skipped by keyboard navigation      | Focusable, but not activatable                     |
| Escape                 | Closes and restores trigger focus   | Same at the root; submenus close one level         |
| Tab                    | Closes and returns focus to trigger | Closes and moves focus to the next element         |
| Body scrolling         | Locked                              | Locked                                             |
| Material backdrop      | Rendered                            | Transparent internal click blocker when modal      |
| Sibling `aria-hidden`  | Applied                             | Not applied                                        |
| Default placement      | Below trigger, aligned to start     | Same                                               |

Keep these differences and document them:

- **Initial focus:** keep Base UI's pointer-open behavior. No item is ready for accidental Enter activation. This differs from the [APG menu pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/), which places focus on an item when a menu opens. Menu has no public `initialFocus` prop, so matching the classic behavior would require a local focus override.
- **Disabled items and Tab:** disabled items remain focusable. With `Menu2Trigger`, Tab closes the menu and moves focus out, as in the APG pattern. See [Without a trigger](/material-ui/react-menu2/#without-a-trigger) for the keyboard differences with an external anchor.
- **Page treatment:** Menu2 does not use Material's modal stack. It shares only the page scroll lock with Modal and does not set `aria-hidden` on siblings. The absence of sibling `aria-hidden` is a DOM observation, not a complete screen-reader accessibility test.
- **Modality:** `modal` defaults to `true`. A modal menu locks page scroll for mouse, keyboard, and touch input, and an internal layer blocks outside clicks. Menus opened by hover are non-modal.

`variant="selectedMenu"` has no direct replacement. It makes the selected item the initial focus target in the classic Menu. A checked radio item records a value, but does not control initial focus in Menu2. A Menu2 keyboard test checks this behavior. See the [upstream discussion of initial focus](https://github.com/mui/base-ui/issues/2143).

Other behavior and caveats:

- **Hover:** submenus open on hover by default, with a 100 ms delay and safe pointer travel. These defaults are configurable.
- **Item styles:** CSS `:hover` uses `action.hover`; `Mui-focusVisible` uses `action.focus`, or the ring under `theme.focusVisible`. Base UI's `highlighted` state remains a customization hook, but does not set the default focus tint.
- **Submenu indicator:** the default chevron points left in RTL. Custom content and components control their own direction; they are not mirrored. Use `slotProps.indicator` to change content or styles, or `slots.indicator` to replace the container. Set `slots.indicator` to `null` to omit it and its spacing.
- **Placement:** a submenu overlaps its parent by 4 px and starts 8 px above the trigger to account for list padding. Collisions can change the resolved placement.
- **Escape:** closes the innermost submenu and returns focus to its trigger. Set `closeParentOnEsc` on the submenu to request closure of the parent menus too.
- **Open tint:** an open submenu trigger uses `action.hover`. Hover-driven closes clear this tint when exit starts. Other closes keep it through exit to prevent a gap before focus returns. Exit timing is internal; `open` still reflects Base UI's logical state.
- **Focus outline after keyboard navigation:** with `theme.focusVisible`, the outline can follow the pointer after keyboard navigation. Base UI moves focus on hover, and the browser can preserve `:focus-visible`. We confirmed this in Chromium with real input. The classic Menu keeps focus and its outline on the keyboard-selected item. Accept this difference; no local focus override is planned.
- **Focus guards:** Base UI inserts guards beside root and submenu triggers while menus are open. Adjacency and child-position selectors can therefore match different elements. The guards use fixed positioning, so they do not add flex or grid gaps by themselves. New parts own their spacing; items do not style a plain `Divider`. An upstream discussion of guard placement remains separate work.
- **Height:** the popup uses the smaller of the viewport limit and Base UI's available height, with internal scrolling.

### Known issues

- **Closing menus:** in Base UI 1.9.0, focus can stay on an item until its exit animation ends. Pressing Escape, then Enter during exit, can still activate that item. This affects Grow and CSS transitions, with or without `keepMounted`. An outside press on a modal menu moves focus from the item to the popup, not to the document body. Enter during exit then does nothing, and focus returns to the trigger, also inside a Dialog. Pointer blocking does not remove the closing menu from the accessibility tree. Track [Base UI issue #5519](https://github.com/mui/base-ui/issues/5519) and [draft PR #5537](https://github.com/mui/base-ui/pull/5537), which combines earlier focus return with native `inert`. Do not add `inert` alone: it can leave focus on the document body.
- **Portal-container refs on mount:** with `defaultOpen` or `keepMounted`, Base UI 1.9.0 can read a container ref before its element is attached. The portal then uses `document.body` instead of the requested container. Use a callback ref with state and pass the resolved element as `container`; an initial `null` makes the portal wait. The accessibility fixtures use this pattern. A general ref-resolution fix belongs upstream; no local runtime patch is included.
- **Containers inside clipping ancestors:** Base UI positions the popup with `position: absolute` by default. A `container` inside a positioned ancestor that clips its overflow, such as the Dialog paper, then clips the menu. The menu shrinks to the space that is left in that ancestor. Submenus render in the same container, so they clip too. Classic Menu does not clip there, with `container` or `disablePortal`, because its Modal root uses `position: fixed`. Set `positionMethod="fixed"` on `Menu2Popup` and on each `Menu2SubmenuPopup`. Menu2 keeps the absolute default, because a fixed popup follows page scroll only through anchor tracking.
- **Scroll lock limits:** Menu2 uses the Modal scroll lock, so it has the same limits as Dialog. It does not lock a page where `html` scrolls the viewport, for example with `html { overflow-x: hidden }`. If other code changes the body overflow or padding while the menu is open, the menu can restore an old value at close. A separate change can fix both for every Modal. Menu2 always locks the document body, also with `container`. The classic Menu locks the `container` instead, so a scrollable container can now scroll under the open menu. A Dialog with `disableScrollLock` blocks the lock of a Menu2 above it, and keeps the lock of a controlled Menu2 below it until the Dialog closes. [PR #49915](https://github.com/mui/material-ui/pull/49915) fixes this for every Modal.
- **Retained menus in dialogs:** a `Menu2Popup` with `keepMounted` inside a kept-mounted Material Dialog can remain under `aria-hidden="true"` when it uses the default portal container. The menu is visible, but can be hidden from assistive technology. Leave `keepMounted` disabled on `Menu2Popup` in this configuration. A `container` inside the Dialog, with `positionMethod="fixed"` on every popup level, keeps `keepMounted` without `aria-hidden`. Automatic integration is deferred. [Base UI issue #5577](https://github.com/mui/base-ui/issues/5577) describes a related portal limitation, but not this exact composition: Material's modal manager hides the retained Menu2 portal.
- **Tooltips on disabled items:** disabled items do not receive pointer events, so a Tooltip on a disabled item opens on keyboard focus only. [PR #48613](https://github.com/mui/material-ui/pull/48613) keeps pointer events on ButtonBase elements that set `focusableWhenDisabled`. After it merges, Menu2 items will set this prop, because Base UI keeps disabled items focusable. Hover will then open the Tooltip, as it does for Button.
- **Trigger click on a modal menu:** the internal layer of a modal menu covers the trigger. A second trigger click therefore closes the menu with the reason `outside-press`, not `trigger-press` as in Base UI. If `onOpenChange` cancels `outside-press`, a trigger click also leaves the menu open. Check both reasons in close logic, or set `modal={false}`.
- **Dialog focus return:** an item press focuses the trigger before a Dialog that the item opens saves its return target. With `closeOnClick={false}`, without `Menu2Trigger`, or with a `finalFocus` other than `true`, the Dialog saves the item instead. If the item unmounts or hides before the Dialog closes, focus moves to the page body. The [Dialog section](/material-ui/react-menu2/#open-a-dialog) shows the workaround.
- **Popup owner state:** popup `slotProps` and theme callbacks receive only the props, as [open question 1](#open-questions) describes. Their `side` and `align` are the requested values, not the values after a collision flip. For the resolved placement, use the `data-side` and `data-align` attributes or the popup `render` state.
- **Column offsets:** inset group labels, inset separators, and the checkbox and radio indicators use fixed offsets for the default 36px column. They do not follow a changed `startAdornment` width, so change them in the theme too. A shared CSS variable can follow in a separate PR.
- **Base UI parts outside the API:** Menu2 does not expose the Base UI `Menu.Arrow` part, the filter parts (`Menu.FilterProvider` and `Menu.Input`), or the `onItemHighlighted` callback. Menu2 has no standalone list. For a list that is always visible, keep `MenuList` and `MenuItem`.
- **Hover open on React 17:** in Base UI 1.9.0 on React 17, a `Menu2Trigger` with `openOnHover` and no `id` does not open on hover. Base UI creates the trigger ID in an effect, so the trigger element mounts again, and the hover listeners stay on the removed element. Set a unique `id` on `Menu2Trigger` from the first render. An `id` that an effect sets later, such as one from `unstable_useId`, also remounts the trigger. React 18 and later do not have this problem.
- **React 17 without a bundler:** the Base UI 1.9.0 ESM files import `react/jsx-runtime` without a file extension. React 17 has no `exports` map, so Node cannot resolve this import in ESM code that runs without a bundler, such as some server code. Bundlers resolve it.

### Compatibility

Keep `disableGutters`, `divider`, `keepMounted`, `container`, and Material's customization mechanisms. Remove `dense`. Theme keys change to `MuiMenu2*`; classic `MuiMenu` and `MuiMenuItem` overrides do not reach the successor.

Migration also changes open/close callbacks, positioning, initial focus, and transition completion. There is no direct equivalent for selected-item initial focus, independent scroll-lock control, or disabling the portal. The [prop map](#appendix-full-prop-mapping) records these limits. This is not a drop-in replacement.

Unlike a classic `MenuItem` with `href`, `Menu2LinkItem` does not support `disabled`. There is no direct replacement for a disabled link item.

### New capabilities

Submenus, checkbox and radio items with indicators, labeled groups, a supplied trigger with ARIA wiring, per-item typeahead labels, hover-open delays, and cancelable open changes with reasons.

### Where the experiment stands

The experiment implements the API above, shared styles, theme registration, RTL integration, live item state, ref composition, and Grow transitions. Tests cover conformance and the main interaction paths, including controlled state, canceled changes, nested Escape, and menus without a trigger.

Menu2 requires Base UI 1.9.0 or later. Version 1.9.0 includes the [menu tree fix](https://github.com/mui/base-ui/pull/5645) and the [transition state fix for retained menus](https://github.com/mui/base-ui/pull/5738). No local patch is needed. The regression tests remain in place.

The playground compares classic Menu and Menu2, focus indicators, transition choices, and reduced motion. [Public demos](/material-ui/react-menu2/), [generated API docs](/material-ui/api/menu-2/), and a [migration guide](/material-ui/migration/upgrade-to-menu-v2/) are available. API generation excludes private defaults.
See the [rollout plan](#rollout-plan) for remaining release work.

### Decisions

These choices are proposed for maintainer review.

| Topic              | Decision and limit                                                                                                                                                                                             |
| :----------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Animation          | Grow by default. Base UI owns mounting and completion. Compatible transition components or CSS remain options. See the transition contract below.                                                              |
| Ripple             | Keep ButtonBase as the default item root, not a nested interactive child. Forward `disableRipple` only when supplied so theme defaults apply. Base UI owns Enter and Space activation.                         |
| Elevation          | Keep the popup's `elevation` prop, default 8, with a root slot override.                                                                                                                                       |
| Backdrop           | A modal root menu blocks outside clicks with an internal layer. No slot or theme key reaches it. The `backdrop` slot is visual and click-through; `null` removes only that slot. No submenu backdrop.          |
| Imperative actions | Keep Base UI's `actionsRef`, which exposes `close()` and `unmount()`. There is no `action.updatePosition()` equivalent.                                                                                        |
| Theme and refs     | Trigger, item, group, label, and separator refs target `HTMLElement`; element-specific refs belong on their render elements. Popup refs target the `HTMLDivElement` surface. Behavioral roots have no DOM ref. |
| Item descriptions  | Use Material UI Tooltip for supplementary text or images, without links, buttons, or other controls. Preview Card is outside the initial release.                                                              |
| Context menu       | A separate component later, with the correct accessibility behavior and touch long-press. Menu2 doesn't support context menus, and the docs and recipes don't show them.                                       |
| Behavior defaults  | Keep Base UI behavior unless an integration requirement needs a change. Material UI owns the modal layer and adds start alignment, submenu offsets, and Grow.                                                  |
| Open tint on close | Track the popup's ending state internally. Clear the exit tint when exit ends or the popup unmounts; do not add a timer or wait for focus return.                                                              |
| Item press focus   | An item press that closes the menu focuses the trigger at once, as in classic Menu. A Dialog that the item opens saves the trigger as its return target. A root `finalFocus` other than `true` skips this.     |
| Final focus target | A ref or function `finalFocus` and the item press focus apply only when focus is on the body or in the menu tree. In Base UI, `finalFocus` also takes focus from an outside element, such as a Dialog field.   |
| Forced colors      | `enhanceHighContrast` styles the item parts and indicators. Disabled cues take precedence over highlight styling.                                                                                              |
| Item adornments    | Items take `startAdornment`, `endAdornment`, and `inset` in place of `ListItemIcon`, `ListItemText`, and a shortcut `Typography` child. `inset` is opt-in. The API takes priority over classic parity.         |

Menu2 passes `modal={false}` to Base UI and implements `modal` with Material UI parts. The scroll lock uses the `ModalManager` instance that Modal uses, so a menu and a Modal on one page share one lock. An internal layer blocks outside clicks for a modal root menu. Both are absent for hover-opened menus and `modal={false}`. The visual `backdrop` slot cannot remove the layer: `slots.backdrop: null` removes only the visual layer. To let outside clicks through, use `modal={false}`.

### Resolved review questions

Keep the numbering for existing review references. "Resolved" means chosen in this proposal, not release-complete.

1. ✅ **Context menu:** a separate component, outside this release.

2. ✅ **Accessibility ownership:** Base UI supplies semantics and interaction; Material UI remains responsible for the composed result, styles, and public customization.

   The default light-theme focus tint has approximately 1.3:1 contrast against white. Matching the classic item does not resolve the [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) gap. A library-wide state-style review remains separate work. Under `theme.focusVisible`, the item uses the classic inset ring instead of the focus tint; the inset avoids clipping in a scrolling popup. Matching styles do not imply identical keyboard-to-pointer behavior; see the caveat above.

   Dedicated axe fixtures check open, nested, and non-modal menus. Base UI 1.8.0 [fixes the portal owner role](https://github.com/mui/base-ui/pull/5058); `aria-required-children` now passes without an exception. In the non-modal fixture, axe reports an `aria-hidden-focus` failure for Base UI's focus guards. The open and nested fixtures report this rule as incomplete. Since axe-core 4.14.1, `aria-valid-attr-value` passes in all three fixtures. The fixtures skip assertions only for `aria-hidden-focus`, and `menus.a11y.json` records the results. Interaction tests check keyboard opening, Tab navigation, reference IDs, and the trigger's label and expanded state. The closing-state audit found the upstream gap listed under [known issues](#known-issues). Recheck it after the upstream fix.

   Repeat manual screen-reader checks after the composition API changes. Use NVDA with Firefox, and VoiceOver with Safari. Record the browser and screen-reader versions, then check:

   - The trigger announces its name, menu-button role, and expanded state.
   - Enter, Space, ArrowDown, and ArrowUp announce the expected first or last item.
   - Escape returns focus to the trigger. Tab and Shift+Tab leave the items without stopping on a hidden focus guard.

3. ✅ **Other defaults:** retain Base UI behavior with the documented Material presentation choices.

4. ✅ **SSR, client directive, and refs:** public modules have `'use client'`. The trigger can render on the server, but the portal popup is client-rendered, including with `defaultOpen` or `keepMounted`. Behavioral roots have no DOM ref. Caller-rendered parts have polymorphic refs; popup refs target the menu surface. The `positioner` and `portal` slot refs give access to their own elements.

5. ✅ **Base UI API exposure:** explicitly pick supported root, trigger, and positioning props. Detached-trigger APIs and horizontal `orientation` remain outside this API. Upstream changes to exposed types still require review.

6. ✅ **Open parent tint:** retain the open and exit tint behavior from the benchmark above. `Mui-open` follows the logical state; exit timing has no public class, style override key, or callback state. A new color token would be a separate design choice.

7. ✅ **Explicit composition:** use the [root, trigger, and popup API](#api-shape-explicit-root-trigger-and-popup) above, with one behavioral owner per trigger. A Material Menubar remains separate work.

8. ✅ **TypeScript minimum:** Material UI supports TypeScript 5 and later ([#49323](https://github.com/mui/material-ui/pull/49323)). This supports the `const` type parameters in Base UI declarations.

### Open questions

These need a maintainer decision before the API is stable.

1. **`render` state shape:** on every part, `render` receives the Base UI state of its part, unchanged. The Material props, such as `divider`, `disableGutters`, and `inset`, are only in `ownerState`, which the `slotProps` callbacks, theme variants, and `styleOverrides` receive.
   - Gains: one rule for all parts, and the Base UI docs and types apply to `render`.
   - Costs: `render` does not see values from theme `defaultProps`, and one element has two state shapes.
   - Alternative: pass `ownerState`, the props plus the live state, to `render` on every part. The popup `ownerState` would then also need the live `open` state.

2. **Classic theme keys:** Menu2 parts render classic components. The separator renders `Divider`, the popup surface `Paper`, and the item roots `ButtonBase`. The theme defaults and styles of these classic keys also reach the Menu2 parts, for example `MuiDivider.defaultProps.variant`. Menu2 resolves the `MuiDivider` variant, so an inset from this default lines up with the Menu2 items.
   - Gains: an existing theme for these components also styles Menu2.
   - Costs: a theme change for a classic component also changes Menu2, and Menu2 must adjust values that do not fit, such as the 72px List inset.
   - Alternative: separate the Menu2 parts from these keys, as Menu2 already does for `MuiMenu` and `MuiMenuItem`. Theme authors then style Menu2 only through the `MuiMenu2*` keys.

3. **Theme types:** the standard Material UI theme types include the `MuiMenu2*` entries.
   - Gains: apps that set `MuiMenu2*` theme keys need no extra import.
   - Costs: most component types import the theme types. So a TypeScript program that imports Material UI loads about 150 more declaration files from Menu2, Base UI, and Floating UI, also when the app does not use Menu2. With a `lib` older than ES2020, the program also loads the `es2020.intl` lib.
   - Alternative: restore the opt-in `Unstable_Menu2/themeAugmentation` import. Both choices keep `@base-ui/react` as a direct dependency of `@mui/material`.

### Rollout plan

1. **Review the proposal:** the benchmark results and the API experiment are ready for maintainer feedback.
2. **Prepare an unstable release:** target a v9 minor release after review.
   - Review the explicit root, trigger, and popup API. Keep detached triggers outside this release.
   - Verify the built package with the supported TypeScript versions, including Menu2 and its theme types.
   - Keep generated PropTypes and API docs aligned with the public components.
   - Keep the public demos and migration guide aligned with the final API and behavior decisions.
   - Validate accessibility in open and nested menus. Record known inherited gaps rather than treating shared styles as proof of compliance.
   - Refresh bundle measurements and run release checks, including browser and visual regressions. Historical results do not validate the release revision.
3. **Stabilize after feedback:** remove `Unstable_` when the API settles. Replacing the classic `Menu` requires a separate migration and release decision.

### Appendix: full prop mapping

Open-state props and callbacks belong to `Menu2` or `Menu2Submenu`.
Positioning, focus return, portal, transition, and surface props belong to `Menu2Popup` or `Menu2SubmenuPopup`.
Trigger behavior belongs to the trigger component.

<details>
<summary>1. Open and close</summary>

| Classic Menu             | New equivalent                     | Notes                                                                                          |
| :----------------------- | :--------------------------------- | :--------------------------------------------------------------------------------------------- |
| Required `open`          | `open` or `defaultOpen`            | Controlled and uncontrolled modes.                                                             |
| `onClose(event, reason)` | `onOpenChange(open, eventDetails)` | Reports both opening and closing. Details include the event, reason, and cancellation methods. |
| No direct equivalent     | `onOpenChangeComplete(open)`       | Reports completion after popup animations. Not an enter-start callback.                        |

</details>

<details>
<summary>2. Positioning</summary>

| Classic Menu / Popover                                | New equivalent                                                        | Notes                                                                                      |
| :---------------------------------------------------- | :-------------------------------------------------------------------- | :----------------------------------------------------------------------------------------- |
| `anchorEl`                                            | `anchor`                                                              | Also accepts refs and virtual elements. Defaults to the supplied trigger.                  |
| `anchorOrigin` + `transformOrigin`                    | `side`, `align`, `sideOffset`, `alignOffset`                          | Placement model changes; animation origin follows resolved placement.                      |
| `anchorReference="anchorPosition"` + `anchorPosition` | Virtual `anchor`                                                      | Caller supplies its rectangle.                                                             |
| `marginThreshold` (16)                                | `collisionPadding` (5)                                                | Different defaults and collision model.                                                    |
| `anchorReference="none"`                              | No direct equivalent                                                  | Omitting `anchor` uses the trigger. Pass a virtual `anchor` at the position that you want. |
| `action.updatePosition()`                             | Automatic tracking                                                    | `disableAnchorTracking` stops anchor tracking; it is not an imperative update method.      |
| No direct equivalent                                  | `collisionBoundary`, `sticky`, `collisionAvoidance`, `positionMethod` | Additional positioning controls.                                                           |

</details>

<details>
<summary>3. Focus and modality</summary>

| Classic Menu                              | New equivalent               | Notes                                                                                                                          |
| :---------------------------------------- | :--------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| `autoFocus`, `disableAutoFocusItem`       | Base UI initial focus        | No direct override. Keyboard and pointer open differ.                                                                          |
| `variant="selectedMenu"`                  | No direct equivalent         | Checkbox and radio items express checked state, not initial focus.                                                             |
| `disableAutoFocus`, `disableEnforceFocus` | No direct equivalent         | `modal` controls outside interaction, not each classic focus option independently.                                             |
| `disableRestoreFocus`                     | `finalFocus={false}`         | A ref or function can instead set the return target.                                                                           |
| `disableScrollLock`                       | No independent equivalent    | `modal={false}` also permits outside interaction. Hover-opened menus do not lock.                                              |
| `hideBackdrop`                            | Cancel `outside-press` close | In `onOpenChange`, call `eventDetails.cancel()` for an outside press. `slots.backdrop: null` removes only the visual layer.    |
| `disablePortal`                           | No equivalent                | The popup always uses a portal.                                                                                                |
| `keepMounted`, `container`                | Same props, with limits      | Client-side portal controls. `container` takes an element or a ref, not a function. In a Dialog, set `positionMethod="fixed"`. |

</details>

<details>
<summary>4. Transitions</summary>

| Classic Menu                               | New equivalent                                                            |
| :----------------------------------------- | :------------------------------------------------------------------------ |
| `TransitionComponent` / `slots.transition` | `slots.transition`, default Grow; `null` for CSS-only animation           |
| `transitionDuration`                       | Same prop: `'auto'`, milliseconds, or separate enter and exit durations   |
| `onTransitionEnter`                        | Transition slot start callbacks, where applicable                         |
| `onTransitionExited`                       | `onOpenChangeComplete(false)` for popup close completion                  |
| `closeAfterTransition`                     | Base UI controls unmounting after popup animations; no equivalent boolean |

Grow animates the popup itself with height-dependent timing. The adapter waits for Base UI's starting state to finish and keeps the opening surface focusable. Current Grow uses Material UI's internal Transition, not react-transition-group. Base UI observes browser animations and owns unmounting and `onOpenChangeComplete`.

A custom transition must forward its child's props and ref, animate that same popup element, and add no DOM wrapper. It must start in time for Base UI to detect the browser animation. Compatibility is tested for Grow, Fade, and Zoom; an arbitrary transition needs validation.

Use `onOpenChangeComplete`, not `slotProps.transition.onEntered` or `onExited`: Base UI can unmount the transition before its completion timer fires. The adapter owns `in`, `appear`, `mountOnEnter`, and `unmountOnExit`. Start callbacks and easing remain available. A slot's `timeout` overrides `transitionDuration`; automatic duration is only passed to a transition that declares support.

`keepMounted` retains a closed popup; it does not replace transition completion. Material transitions follow `theme.motion.reducedMotion`. CSS animations must apply a reduced-motion policy separately.

For CSS-only animation:

```tsx
<Menu2Popup
  slots={{ transition: null }}
  slotProps={{
    root: {
      sx: {
        transition: 'opacity 250ms',
        '&[data-starting-style], &[data-ending-style]': { opacity: 0 },
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      },
    },
  }}
>
  <Menu2Item>Profile</Menu2Item>
</Menu2Popup>
```

This example follows the system preference. The playground also shows the theme policy, including `always` and `never`. `transitionDuration` has no effect when `slots.transition` is `null`.

</details>

<details>
<summary>5. Styling and slots</summary>

| Classic Menu                           | New equivalent                                     | Notes                                      |
| :------------------------------------- | :------------------------------------------------- | :----------------------------------------- |
| `root` slot                            | Popup's `portal` slot                              | Shared stacking layer.                     |
| `paper` slot                           | Popup's `root` slot                                | Paper surface with the menu role.          |
| `list`, `transition`, `backdrop` slots | Same names on the popup                            | The backdrop is visual and root-menu only. |
| No direct equivalent                   | `positioner` slot                                  | Positioning styles, attributes, and ref.   |
| `elevation`                            | Same prop, default 8                               | Forwarded to Paper.                        |
| Paper viewport height limit            | `min(calc(100vh - 96px), var(--available-height))` | Also respects available collision space.   |
| `BackdropProps`                        | `slotProps.backdrop`                               | Customizes the visual backdrop.            |
| `PopoverClasses`                       | No equivalent                                      | Menu2 does not render Popover.             |

</details>

<details>
<summary>6. Item props</summary>

| Classic MenuItem / MenuList                                        | New equivalent                          | Notes                                                                                                                                             |
| :----------------------------------------------------------------- | :-------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `disableGutters`, `divider`                                        | Same props                              | Presentation remains Material-owned.                                                                                                              |
| `ListItemIcon`, `ListItemText inset`, shortcut `Typography`        | `startAdornment`, `endAdornment`        | `ListItemText inset` becomes `inset`. Do not keep them as children: they keep their List styles.                                                  |
| `dense`, `MenuList.dense`                                          | Removed                                 | Menu2 has no dense mode.                                                                                                                          |
| `<Divider />`                                                      | `Menu2Separator`                        | Owns its margins and inset, including beside submenu focus guards.                                                                                |
| `selected`                                                         | Removed                                 | Use dedicated checkbox and radio items for checked state.                                                                                         |
| `disabled`                                                         | Same prop on supported item parts       | Disabled items remain focusable. `Menu2LinkItem` does not support `disabled`.                                                                     |
| No equivalent                                                      | `closeOnClick`                          | Defaults to `true` on Menu2Item; `false` on link, checkbox, and radio items. Submenu triggers open the submenu instead of activating a leaf item. |
| `href` / `LinkComponent`                                           | `Menu2LinkItem`                         | Renders an anchor by default; use `render={<RouterLink to="/profile" />}` for a routing link.                                                     |
| Item `autoFocus`                                                   | No dedicated equivalent                 | Base UI owns initial menu focus.                                                                                                                  |
| `disableRipple`                                                    | Same prop                               | `MuiButtonBase` theme defaults apply unless overridden.                                                                                           |
| `focusVisibleClassName`, `onFocusVisible`, `action.focusVisible()` | No dedicated Menu2 equivalents          | Use `.Mui-focusVisible` for the keyboard focus indicator. The highlighted state also includes pointer navigation.                                 |
| `MenuList.disableListWrap`                                         | `loopFocus`, default `true`             | Inverse boolean.                                                                                                                                  |
| `MenuList.autoFocus` / `autoFocusItem` / `variant`                 | No direct equivalent                    | Initial focus follows Base UI behavior.                                                                                                           |
| `MenuList.disablePadding`, `subheader`                             | `Menu2Popup` styles, groups, and labels | For `disablePadding`, set `--Menu2-listPadding` to `0px` on the popup. Use semantic groups for labeled sections.                                  |

</details>

## Resources and benchmarks

- [Proof of concept #48663](https://github.com/mui/material-ui/pull/48663) and [experiment #48823](https://github.com/mui/material-ui/pull/48823).
- Main requests: [nested menus #11723](https://github.com/mui/material-ui/issues/11723), [packaged Menubar #48336](https://github.com/mui/material-ui/issues/48336), and [nested menu docs #45790](https://github.com/mui/material-ui/issues/45790).
- [Base UI Menu](https://base-ui.com/react/components/menu), [release history](https://base-ui.com/react/overview/releases), and [initial-focus discussion](https://github.com/mui/base-ui/issues/2143).

### Bundle cost

These measurements compare `4a2609702e` with the merge base `9769f52fee`, using the same installed dependencies and build tools.
They include the explicit Root/Trigger/Popup API and exclude the removed Material detached-trigger API.
Both revisions use production ESM builds, Node.js 24.16.0, Vite 8.3.8, and gzip level 9.
React, React DOM, `@emotion/react`, and `@emotion/styled` are external.
The Menu2 measurements include Base UI 1.9.0 without a local patch.
These are import bundles, not complete applications. Sizes use decimal kB.

Each menu case includes Button. The classic case adds Menu and MenuItem; the Menu2 case adds Menu2, Menu2Trigger, Menu2Popup, and Menu2Item.
The submenu case also adds Menu2Submenu, Menu2SubmenuTrigger, and Menu2SubmenuPopup.
The high-contrast case adds `enhanceHighContrast` from `@mui/material/styles` to the classic imports, and the density case adds `unstable_enhanceDensity`.
The table uses component subpath imports. The Menu2 imports use the `Unstable_` prefix.

| Imports                             | Minified kB | Gzip kB |
| :---------------------------------- | ----------: | ------: |
| Classic Menu, merge base            |     128.153 |  41.007 |
| Classic Menu, this PR               |     128.531 |  41.111 |
| Classic + high contrast, merge base |     137.391 |  42.884 |
| Classic + high contrast, this PR    |     140.799 |  43.516 |
| Classic + density, merge base       |     162.719 |  48.153 |
| Classic + density, this PR          |     164.008 |  48.387 |
| Menu2                               |     246.848 |  80.889 |
| Menu2 with submenu                  |     256.032 |  83.325 |
| Classic Menu and Menu2              |     275.066 |  89.807 |
| Classic Menu and Menu2 with submenu |     284.230 |  92.249 |

The classic subpath case grows by **104 B gzip**. Named barrel imports grow by **136 B gzip**.
This growth comes from the `ModalManager` scroll lock that Menu2 shares with Modal.
Button-only imports stay within 1 B gzip through either import path.
With `enhanceHighContrast`, the classic case grows by **632 B gzip**, including the new Menu2 styles in the helper.
With `unstable_enhanceDensity`, it grows by **234 B gzip**, including the new Menu2 styles in the helper.
None of these classic-only cases retains Base UI or Floating UI modules.
These are total PR costs for the measured imports, not a guarantee for every classic component.

Menu2 is not a size reduction: it costs **39.778 kB gzip** more than the classic case.
Adding Menu2 alongside classic Menu costs **48.696 kB gzip** in this fixture.
Adding submenu support to the Menu2 case costs a further **2.436 kB gzip**.
Application results depend on the components and dependencies already in use.

Run `pnpm -r --filter @mui/material... build`, then `pnpm exec node test/bundle-size/menu2.mjs` to repeat the comparison.
The script also accepts a path to a baseline Material package build. Use the same installed dependencies for that build.
It checks the retained module graph and fails if classic imports include Base UI or Floating UI code, or if the selected Material build is not used.
Two runs of each revision produced identical results. Repeat the check on the release revision.
